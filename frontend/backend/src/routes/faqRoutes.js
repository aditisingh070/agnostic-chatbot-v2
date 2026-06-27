const express = require('express');
const { body } = require('express-validator');
const { getAllFAQs, createFAQ, updateFAQ, deleteFAQ } = require('../controllers/faqController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/', getAllFAQs);

router.post(
  '/',
  protect,
  adminOnly,
  [
    body('question').notEmpty().withMessage('Question is required'),
    body('answer').notEmpty().withMessage('Answer is required'),
    body('category').isIn(['fees', 'exams', 'scholarships', 'timetable', 'admissions', 'general', 'admin'])
      .withMessage('Invalid category'),
  ],
  validate,
  createFAQ
);

router.put('/:id', protect, adminOnly, updateFAQ);

router.delete('/:id', protect, adminOnly, deleteFAQ);

module.exports = router;
