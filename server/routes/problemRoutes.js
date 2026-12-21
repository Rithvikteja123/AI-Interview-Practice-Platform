const express = require('express');
const {
  getProblems,
  getProblemById,
  getProblemBySlug,
  regenerateProblem,
  getPatterns,
  getCategories,
} = require('../controllers/problemController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all problem routes
router.use(protect);

// Catalog / filtering
router.get('/', getProblems);
router.get('/patterns', getPatterns);
router.get('/categories', getCategories);

// Single problem (lazy generation happens here)
router.get('/slug/:slug', getProblemBySlug);
router.get('/:id', getProblemById);

// Admin: force regenerate AI content
router.post('/:id/regenerate', regenerateProblem);

module.exports = router;

