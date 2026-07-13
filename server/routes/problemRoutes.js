const express = require('express');
const { getProblems, getProblemById } = require('../controllers/problemController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all problem routes
router.use(protect);

router.get('/', getProblems);
router.get('/:id', getProblemById);

module.exports = router;
