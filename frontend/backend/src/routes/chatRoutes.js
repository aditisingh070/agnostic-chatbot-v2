const express = require('express');
const { body, param } = require('express-validator');
const { sendMessage, getHistory, submitFeedback } = require('../controllers/chatController');
const { chatLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/message',
  chatLimiter,
  [
    body('message').notEmpty().withMessage('Message is required').isLength({ max: 1000 }).withMessage('Message too long'),
    body('sessionId').optional().isUUID().withMessage('Invalid session ID'),
  ],
  validate,
  sendMessage
);

router.get(
  '/history/:sessionId',
  [param('sessionId').notEmpty().withMessage('Session ID is required')],
  validate,
  getHistory
);

router.post(
  '/feedback',
  [
    body('sessionId').notEmpty().withMessage('Session ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().isLength({ max: 500 }),
  ],
  validate,
  submitFeedback
);

module.exports = router;
