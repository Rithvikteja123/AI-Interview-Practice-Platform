const { Problem } = require('../models');
const { Op } = require('sequelize');
const {
  generateAndSaveProblemContent,
  regenerateProblemContent,
  needsGeneration,
} = require('../services/problemGeneratorService');

// ── List all problems (catalog view — never triggers AI) ─────
const getProblems = async (req, res, next) => {
  try {
    const { search, difficulty, tag, pattern, category, source } = req.query;
    const where = {};

    if (search) {
      where.title = { [Op.like]: `%${search}%` };
    }

    if (difficulty) {
      where.difficulty = difficulty.toLowerCase();
    }

    if (pattern) {
      where.pattern = pattern;
    }

    if (category) {
      where.category = category;
    }

    if (source) {
      where.source = source;
    }

    if (tag) {
      where.tags = { [Op.substring]: `"${tag}"` }; // Simple JSON text matching
    }

    const problems = await Problem.findAll({
      where,
      attributes: { exclude: ['hiddenTestCases'] },
      order: [['order', 'ASC'], ['title', 'ASC']],
    });

    res.status(200).json({ success: true, problems });
  } catch (error) { next(error); }
};

// ── Get single problem by ID — LAZY GENERATION HOOK ──────────
const getProblemById = async (req, res, next) => {
  try {
    let problem = await Problem.findByPk(req.params.id, {
      attributes: { exclude: ['hiddenTestCases'] }
    });

    if (!problem) {
      res.status(404);
      throw new Error('Problem not found');
    }

    // ── Lazy AI generation: if content is missing, generate now ──
    if (needsGeneration(problem)) {
      try {
        // Re-fetch with all fields (we need hiddenTestCases for saving)
        const fullProblem = await Problem.findByPk(req.params.id);
        await generateAndSaveProblemContent(fullProblem);

        // Re-fetch without hidden tests for the response
        problem = await Problem.findByPk(req.params.id, {
          attributes: { exclude: ['hiddenTestCases'] }
        });
      } catch (aiError) {
        console.error(`[ProblemController] AI generation failed for problem ${req.params.id}:`, aiError.message);
        // Return the problem as-is (with null description) — don't block the request
        return res.status(200).json({
          success: true,
          problem,
          _meta: { generationPending: true, error: 'AI content generation failed. Try again later.' }
        });
      }
    }

    res.status(200).json({ success: true, problem });
  } catch (error) { next(error); }
};

// ── Get single problem by slug ───────────────────────────────
const getProblemBySlug = async (req, res, next) => {
  try {
    let problem = await Problem.findOne({
      where: { slug: req.params.slug },
      attributes: { exclude: ['hiddenTestCases'] }
    });

    if (!problem) {
      res.status(404);
      throw new Error('Problem not found');
    }

    // Lazy generation (same as getById)
    if (needsGeneration(problem)) {
      try {
        const fullProblem = await Problem.findOne({ where: { slug: req.params.slug } });
        await generateAndSaveProblemContent(fullProblem);
        problem = await Problem.findOne({
          where: { slug: req.params.slug },
          attributes: { exclude: ['hiddenTestCases'] }
        });
      } catch (aiError) {
        console.error(`[ProblemController] AI generation failed for slug ${req.params.slug}:`, aiError.message);
        return res.status(200).json({
          success: true,
          problem,
          _meta: { generationPending: true, error: 'AI content generation failed. Try again later.' }
        });
      }
    }

    res.status(200).json({ success: true, problem });
  } catch (error) { next(error); }
};

// ── Force regenerate AI content ──────────────────────────────
const regenerateProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findByPk(req.params.id);
    if (!problem) {
      res.status(404);
      throw new Error('Problem not found');
    }

    await regenerateProblemContent(problem);

    const updated = await Problem.findByPk(req.params.id, {
      attributes: { exclude: ['hiddenTestCases'] }
    });

    res.status(200).json({ success: true, problem: updated });
  } catch (error) { next(error); }
};

// ── Get distinct patterns for filtering ──────────────────────
const getPatterns = async (req, res, next) => {
  try {
    const results = await Problem.findAll({
      attributes: ['pattern'],
      where: { pattern: { [Op.not]: null } },
      group: ['pattern'],
      order: [['pattern', 'ASC']],
      raw: true,
    });
    res.status(200).json({ success: true, patterns: results.map(r => r.pattern) });
  } catch (error) { next(error); }
};

// ── Get distinct categories for filtering ────────────────────
const getCategories = async (req, res, next) => {
  try {
    const results = await Problem.findAll({
      attributes: ['category'],
      where: { category: { [Op.not]: null } },
      group: ['category'],
      order: [['category', 'ASC']],
      raw: true,
    });
    res.status(200).json({ success: true, categories: results.map(r => r.category) });
  } catch (error) { next(error); }
};

module.exports = {
  getProblems,
  getProblemById,
  getProblemBySlug,
  regenerateProblem,
  getPatterns,
  getCategories,
};

