const { GoogleGenerativeAI } = require('@google/generative-ai');

// ── Gemini Helper (mirrors aiService.js pattern) ─────────────
const getGenAI = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

const callGeminiWithTimeout = async (prompt, schema, retryCount = 0) => {
  const timeoutMs = 60000; // 60s — generation is longer than suggestions

  const apiCall = async () => {
    const ai = getGenAI();
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const model = ai.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  };

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Problem generation timed out')), timeoutMs);
  });

  try {
    return await Promise.race([apiCall(), timeoutPromise]);
  } catch (error) {
    if (retryCount < 1) {
      console.warn(`Problem generation failed. Retrying once... Error: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return callGeminiWithTimeout(prompt, schema, retryCount + 1);
    }
    throw error;
  }
};

// ── Response Schema ──────────────────────────────────────────
const PROBLEM_CONTENT_SCHEMA = {
  type: 'object',
  properties: {
    description: { type: 'string' },
    examples: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          input:       { type: 'string' },
          output:      { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['input', 'output'],
      },
    },
    constraints: {
      type: 'array',
      items: { type: 'string' },
    },
    starterCode: {
      type: 'object',
      properties: {
        javascript: { type: 'string' },
        python:     { type: 'string' },
        cpp:        { type: 'string' },
        java:       { type: 'string' },
      },
      required: ['javascript', 'python', 'cpp', 'java'],
    },
    publicTestCases: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          input:          { type: 'string' },
          expectedOutput: { type: 'string' },
        },
        required: ['input', 'expectedOutput'],
      },
    },
    hiddenTestCases: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          input:          { type: 'string' },
          expectedOutput: { type: 'string' },
        },
        required: ['input', 'expectedOutput'],
      },
    },
  },
  required: ['description', 'examples', 'constraints', 'starterCode', 'publicTestCases', 'hiddenTestCases'],
};

// ── In-flight lock: prevent duplicate Gemini calls for the same problem ──
const generationInFlight = new Map();

/**
 * Generate full problem content via Gemini and persist it.
 * Returns the updated problem instance.
 *
 * @param {object} problem - Sequelize Problem instance (must have title, difficulty, pattern, etc.)
 * @returns {object} The updated problem with AI-generated content
 */
const generateAndSaveProblemContent = async (problem) => {
  // Check if generation is already in flight for this problem
  if (generationInFlight.has(problem.id)) {
    return generationInFlight.get(problem.id);
  }

  const generationPromise = (async () => {
    try {
      const prompt = buildPrompt(problem);
      console.log(`[ProblemGenerator] Generating content for: "${problem.title}" (ID: ${problem.id})`);

      const content = await callGeminiWithTimeout(prompt, PROBLEM_CONTENT_SCHEMA);

      // Persist to database — this is the "cache forever" step
      problem.description    = content.description;
      problem.examples       = content.examples;
      problem.constraints    = content.constraints;
      problem.starterCode    = content.starterCode;
      problem.publicTestCases = content.publicTestCases;
      problem.hiddenTestCases = content.hiddenTestCases;
      problem.aiGenerated    = true;
      problem.aiGeneratedAt  = new Date();

      await problem.save();

      console.log(`[ProblemGenerator] ✓ Content saved for: "${problem.title}"`);
      return problem;
    } finally {
      generationInFlight.delete(problem.id);
    }
  })();

  generationInFlight.set(problem.id, generationPromise);
  return generationPromise;
};

/**
 * Force regenerate content for a problem (admin action).
 */
const regenerateProblemContent = async (problem) => {
  // Clear existing content so the prompt doesn't reference stale data
  problem.description    = null;
  problem.examples       = [];
  problem.constraints    = [];
  problem.starterCode    = null;
  problem.publicTestCases = [];
  problem.hiddenTestCases = [];
  await problem.save();

  return generateAndSaveProblemContent(problem);
};

/**
 * Check if a problem needs AI content generation.
 */
const needsGeneration = (problem) => {
  return !problem.description;
};

// ── Prompt Builder ───────────────────────────────────────────
function buildPrompt(problem) {
  const patternHint = problem.pattern ? `\nAlgorithm Pattern: ${problem.pattern}` : '';
  const categoryHint = problem.category ? `\nCategory: ${problem.category}` : '';
  const sourceHint = problem.source ? `\nInspired by: ${problem.source}` : '';
  const tagsHint = problem.tags && problem.tags.length > 0 ? `\nRelated tags: ${problem.tags.join(', ')}` : '';

  return `
You are an expert competitive programming problem designer for a technical interview platform called AceMock.

Generate complete problem content for the following coding problem:

Problem Title: "${problem.title}"
Difficulty: ${problem.difficulty}${patternHint}${categoryHint}${sourceHint}${tagsHint}

Generate:

1. **description**: A clear, detailed problem description (3-5 paragraphs). Use backticks for code/variable names. Do NOT include examples or constraints in the description — those go in separate fields.

2. **examples**: 2-3 examples with input, output, and explanation. Input/output should be plain text (comma-separated values, newline-separated for multiple inputs). These must be correct and match the problem logic.

3. **constraints**: 4-6 constraints on input size and value ranges (e.g. "1 <= nums.length <= 10^4").

4. **starterCode**: Complete starter code in 4 languages (javascript, python, cpp, java). Each starter code MUST:
   - Read input from stdin (line by line)
   - Parse the input into the correct data structure
   - Call a solution function (with the core logic left empty for the candidate to fill)
   - Print the result to stdout
   - The solution function should return a default value (0, false, [], empty string, etc.)

   Input format rules:
   - Arrays: comma-separated values on a single line (e.g. "2,7,11,15")
   - Multiple inputs: separate lines (e.g. line 1 = array, line 2 = target)
   - Matrices/2D arrays: semicolon-separated rows (e.g. "1,3;2,6;8,10")
   - Strings: single line
   - Output: single line, matching the format used in test cases

   JavaScript must use: const readline = require('readline');
   Python must use: import sys and sys.stdin.read()
   C++ must use: #include <iostream> with getline
   Java must use: BufferedReader with InputStreamReader

5. **publicTestCases**: 2-3 test cases (input + expectedOutput as plain strings). These are shown to the candidate.

6. **hiddenTestCases**: 3-5 additional test cases including edge cases (empty input, single element, large values, negative numbers, etc.). These are NOT shown to the candidate.

IMPORTANT:
- All test case inputs and outputs must exactly match the parsing format in the starter code.
- The starter code must compile/run without errors even with the empty solution function.
- Make the problem description original — do NOT copy verbatim from any source.
- Difficulty "${problem.difficulty}" means: easy = straightforward single-pass or hash map, medium = requires known algorithm pattern, hard = complex optimization or multiple patterns.

Return valid JSON matching the schema exactly.
`;
}

module.exports = {
  generateAndSaveProblemContent,
  regenerateProblemContent,
  needsGeneration,
};
