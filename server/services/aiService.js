const { GoogleGenerativeAI } = require('@google/generative-ai');

// Global API instance, initialized lazily to avoid crash if env is missing at start
let genAIInstance = null;

const getGenAI = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

/**
 * Helper to wrap Gemini calls with timeout and retry logic.
 * Retry count is max 1. Timeout defaults to 30 seconds.
 */
const callGeminiWithTimeoutAndRetry = async (prompt, schema, retryCount = 0) => {
  const timeoutMs = 30000;
  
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
    
    // Parse to validate JSON
    return JSON.parse(responseText);
  };

  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Gemini API call timed out')), timeoutMs);
  });

  try {
    // Race the API call against the timeout
    return await Promise.race([apiCall(), timeoutPromise]);
  } catch (error) {
    // Check if we can retry
    if (retryCount < 1) {
      console.warn(`Gemini call failed/timed out. Retrying once... Error: ${error.message}`);
      // Simple exponential backoff wait of 1s
      await new Promise(resolve => setTimeout(resolve, 1000));
      return callGeminiWithTimeoutAndRetry(prompt, schema, retryCount + 1);
    }
    throw error;
  }
};

const SUGGESTION_SCHEMA = {
  type: 'object',
  properties: {
    observation: { type: 'string' },
    suggestedQuestion: { type: 'string' },
    reason: { type: 'string' },
    type: { 
      type: 'string', 
      enum: ['probe', 'hint', 'optimization', 'edge-case', 'follow-up'] 
    }
  },
  required: ['observation', 'suggestedQuestion', 'reason', 'type']
};

const REPORT_SCHEMA = {
  type: 'object',
  properties: {
    overallScore: { type: 'integer' },
    summary: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    weaknesses: { type: 'array', items: { type: 'string' } },
    problemSolving: { type: 'string' },
    codeQuality: { type: 'string' },
    communication: { type: 'string' },
    recommendedTopics: { type: 'array', items: { type: 'string' } },
    nextSteps: { type: 'array', items: { type: 'string' } }
  },
  required: [
    'overallScore',
    'summary',
    'strengths',
    'weaknesses',
    'problemSolving',
    'codeQuality',
    'communication',
    'recommendedTopics',
    'nextSteps'
  ]
};

/**
 * Generate real-time suggestion for the interviewer.
 */
const generateInterviewerSuggestion = async ({
  problemTitle,
  problemDescription,
  difficulty,
  candidateCode,
  lastVerdict,
  passedTests,
  totalTests,
  elapsedTime,
}) => {
  const prompt = `
You are an expert technical interviewer assistant (AI Copilot) for AceMock.
Analyze the current state of a technical interview and suggest a subtle, strategic probing question or hint that the interviewer can ask the candidate. Do not give away the solution directly.

Current context:
- Problem: "${problemTitle}" (${difficulty} difficulty)
- Problem Description:
"""
${problemDescription}
"""
- Candidate's current code:
\`\`\`
${candidateCode}
\`\`\`
- Last submission verdict: ${lastVerdict || 'None'}
- Test cases passed: ${passedTests !== undefined ? `${passedTests} / ${totalTests}` : 'N/A'}
- Elapsed time: ${elapsedTime || 'N/A'} minutes

Tasks:
1. Examine if the candidate is stuck, has syntax errors, is missing key edge cases, or has an un-optimized approach.
2. Formulate a suggested question or hint that guides the candidate without telling them the code to write.
3. Classify the suggestion type as one of: 'probe' (checking logic), 'hint' (guiding past a block), 'optimization' (improving space/time complexity), 'edge-case' (pointing out empty/null/boundary states), 'follow-up' (if they succeeded, ask what next).

Return validated structured JSON matching the requested schema.
`;

  try {
    return await callGeminiWithTimeoutAndRetry(prompt, SUGGESTION_SCHEMA);
  } catch (error) {
    console.error('AI Copilot Suggestion Generation Failed:', error);
    // Fallback response to avoid breaking the lifecycle
    return {
      observation: 'Unable to analyze code due to an AI model error.',
      suggestedQuestion: 'How would you test this code with edge cases?',
      reason: 'AI service returned an error: ' + error.message,
      type: 'probe'
    };
  }
};

/**
 * Generate a comprehensive post-interview feedback report.
 */
const generatePostInterviewReport = async ({
  title,
  duration,
  problems,
  submissions,
  timeline,
  evaluation,
  monitoring,
}) => {
  const prompt = `
You are an expert hiring manager and technical assessor.
Evaluate the candidate's performance across the entire interview session and compile a formal post-interview report.

Session summary:
- Interview: "${title}"
- Duration: ${Math.round(duration / 60)} minutes
- Problems Attempted:
${problems.map(p => `- ${p.title} (${p.difficulty}): ${p.description.substring(0, 150)}...`).join('\n')}

Submissions History:
${submissions.map(s => `- Problem ID ${s.problemId}: verdict "${s.verdict}", language "${s.language}"`).join('\n')}

Code edits count: ${timeline?.length || 0}
Interviewer Evaluation:
- Host Score: ${evaluation?.score || 'N/A'} / 10
- Host Feedback: "${evaluation?.feedback || 'N/A'}"
- Strong areas noticed: ${evaluation?.strongAreas?.join(', ') || 'N/A'}
- Weak areas noticed: ${evaluation?.weakAreas?.join(', ') || 'N/A'}
- Recommendation: "${evaluation?.hireRecommendation || 'N/A'}"

Safe monitoring summary:
- Tab switches: ${monitoring?.tabSwitchCount || 0}
- Camera disabled count: ${monitoring?.cameraDisabledCount || 0}
- Mic muted count: ${monitoring?.micMutedCount || 0}

Evaluate:
- problemSolving: critical thinking, algorithmic approach.
- codeQuality: clean code, syntax correctness, structuring.
- communication: ability to express logic and cooperate.

Provide a constructive overview. If monitoring flags exist (e.g. high tab switches), mention them neutrally as an item for verification. Provide an overall score (0-100).
Return structured JSON matching the requested schema. Do not output anything outside JSON.
`;

  try {
    return await callGeminiWithTimeoutAndRetry(prompt, REPORT_SCHEMA);
  } catch (error) {
    console.error('AI Report Generation Failed:', error);
    // Fallback response
    return {
      overallScore: 50,
      summary: 'Post-interview report could not be generated dynamically due to an AI service interruption.',
      strengths: ['Collaborated with the interviewer'],
      weaknesses: ['Service interruption prevented further analysis'],
      problemSolving: 'Interrupted evaluation.',
      codeQuality: 'Interrupted evaluation.',
      communication: 'Interrupted evaluation.',
      recommendedTopics: ['System Architecture'],
      nextSteps: ['Follow up with the interviewer regarding final evaluation notes.']
    };
  }
};

module.exports = {
  generateInterviewerSuggestion,
  generatePostInterviewReport
};
