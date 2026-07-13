const axios = require('axios');

const LANGUAGE_MAP = {
  javascript: 93, // Node.js 18.15.0
  python: 71,     // Python 3.8.1
  java: 62,       // OpenJDK 13.0.1 (or 91 for 17 depending on Judge0 instance)
  cpp: 54,        // GCC 9.2.0
  typescript: 74, // TypeScript 3.7.4
  rust: 73,       // Rust 1.40.0
};

/**
 * Normalizes Judge0 output Base64 or standard string.
 */
const decodeBase64 = (str) => {
  if (!str) return '';
  try {
    return Buffer.from(str, 'base64').toString('utf-8');
  } catch {
    return str;
  }
};

class Judge0Service {
  constructor() {
    this.apiUrl = process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
    this.apiKey = process.env.JUDGE0_API_KEY || '';
    this.apiHost = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';
  }

  getHeaders() {
    return {
      'content-type': 'application/json',
      'X-RapidAPI-Key': this.apiKey,
      'X-RapidAPI-Host': this.apiHost
    };
  }

  /**
   * Submits code for execution and returns a token.
   */
  async submitCode(language, code, stdin = '') {
    const language_id = LANGUAGE_MAP[language];
    if (!language_id) throw new Error(`Language '${language}' is not supported.`);

    const payload = {
      language_id,
      source_code: Buffer.from(code).toString('base64'),
      stdin: stdin ? Buffer.from(stdin).toString('base64') : undefined,
    };

    try {
      const response = await axios.post(`${this.apiUrl}/submissions?base64_encoded=true&wait=false`, payload, {
        headers: this.getHeaders()
      });
      return response.data.token;
    } catch (err) {
      console.error('Judge0 Submission Error:', err.response?.data || err.message);
      throw new Error('Failed to submit code for execution.');
    }
  }

  /**
   * Polls the submission status until it is finished (status.id > 2).
   */
  async getSubmissionStatus(token) {
    const maxRetries = 15;
    let retries = 0;

    while (retries < maxRetries) {
      try {
        const response = await axios.get(`${this.apiUrl}/submissions/${token}?base64_encoded=true`, {
          headers: this.getHeaders()
        });

        const statusId = response.data.status?.id;

        // 1: In Queue, 2: Processing
        if (statusId <= 2) {
          retries++;
          await new Promise(resolve => setTimeout(resolve, 1000)); // wait 1 sec
          continue;
        }

        return this._formatResult(response.data);
      } catch (err) {
        console.error('Judge0 Polling Error:', err.response?.data || err.message);
        throw new Error('Failed to fetch code execution results.');
      }
    }

    throw new Error('Code execution timed out.');
  }

  /**
   * Formats raw Judge0 response into our standard verdict object.
   */
  _formatResult(data) {
    return {
      stdout: decodeBase64(data.stdout),
      stderr: decodeBase64(data.stderr),
      compileOutput: decodeBase64(data.compile_output),
      message: decodeBase64(data.message),
      verdict: data.status?.description || 'Unknown',
      runtime: data.time || '0',
      memory: data.memory || '0',
    };
  }

  /**
   * Convenience method to execute and wait for the result in one go.
   */
  async executeAndWait(language, code, stdin = '') {
    const token = await this.submitCode(language, code, stdin);
    return await this.getSubmissionStatus(token);
  }
}

module.exports = new Judge0Service();
