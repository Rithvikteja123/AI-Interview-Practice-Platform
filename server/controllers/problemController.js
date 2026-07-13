const { Problem } = require('../models');
const { Op } = require('sequelize');

const getProblems = async (req, res, next) => {
  try {
    const { search, difficulty, tag } = req.query;
    const where = {};

    if (search) {
      where.title = { [Op.like]: `%${search}%` };
    }

    if (difficulty) {
      where.difficulty = difficulty.toLowerCase();
    }

    if (tag) {
      where.tags = { [Op.substring]: `"${tag}"` }; // Simple JSON text matching
    }

    const problems = await Problem.findAll({
      where,
      attributes: { exclude: ['hiddenTestCases'] }
    });

    res.status(200).json({ success: true, problems });
  } catch (error) { next(error); }
};

const getProblemById = async (req, res, next) => {
  try {
    const problem = await Problem.findByPk(req.params.id, {
      attributes: { exclude: ['hiddenTestCases'] }
    });

    if (!problem) {
      res.status(404);
      throw new Error('Problem not found');
    }

    res.status(200).json({ success: true, problem });
  } catch (error) { next(error); }
};

module.exports = { getProblems, getProblemById };
