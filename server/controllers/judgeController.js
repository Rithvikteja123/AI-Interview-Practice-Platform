const judge0Service = require('../services/judge0Service');
const { Submission, Problem, User } = require('../models');

exports.runCode = async (req, res) => {
  try {
    const { language, code, stdin } = req.body;
    if (!language || !code) return res.status(400).json({ success: false, message: 'Language and code are required.' });

    const result = await judge0Service.executeAndWait(language, code, stdin);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to run code.' });
  }
};

exports.submitCode = async (req, res) => {
  try {
    const { roomId, sessionId, language, code, stdin, problemId } = req.body;
    if (!roomId || !language || !code) return res.status(400).json({ success: false, message: 'RoomId, language, and code are required.' });

    let result = null;

    if (problemId) {
      const problem = await Problem.findByPk(problemId);
      if (!problem) return res.status(404).json({ success: false, message: 'Problem not found.' });

      const tests = problem.hiddenTestCases || [];
      if (tests.length > 0) {
        let passedAll = true;
        for (let i = 0; i < tests.length; i++) {
          const test = tests[i];
          const testResult = await judge0Service.executeAndWait(language, code, test.input);

          if (testResult.verdict !== 'Accepted') {
            passedAll = false;
            result = testResult;
            break;
          }

          const out = (testResult.stdout || '').trim();
          const expected = (test.expectedOutput || '').trim();
          if (out !== expected) {
            passedAll = false;
            result = testResult;
            result.verdict = 'Wrong Answer';
            result.message = `Failed on test case ${i + 1}`;
            break;
          }
        }
        if (passedAll) {
          result = { verdict: 'Accepted', stdout: `Successfully passed all ${tests.length} hidden test cases.`, stderr: '', compileOutput: '', runtime: 'N/A', memory: 'N/A' };
        }
      } else {
        result = await judge0Service.executeAndWait(language, code, stdin);
      }
    } else {
      result = await judge0Service.executeAndWait(language, code, stdin);
    }

    const submission = await Submission.create({
      roomCode: roomId, // roomId from client is actually roomCode
      sessionId: sessionId || null,
      userId: req.user.id,
      problemId: problemId || null,
      language,
      code,
      stdin,
      stdout: result.stdout,
      stderr: result.stderr,
      compileOutput: result.compileOutput,
      verdict: result.verdict,
      runtime: result.runtime,
      memory: result.memory,
    });

    res.json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to submit code.' });
  }
};

exports.getRoomSubmissions = async (req, res) => {
  try {
    const { roomId } = req.params;
    const submissions = await Submission.findAll({
      where: { roomCode: roomId },
      include: [{ model: User, as: 'user', attributes: ['name', 'profileImage'] }],
      order: [['createdAt', 'DESC']],
      limit: 50
    });

    res.json({ success: true, submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch submission history.' });
  }
};
