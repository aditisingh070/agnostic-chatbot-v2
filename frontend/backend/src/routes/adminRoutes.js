const express = require('express');
const {
  getDashboardStats,
  getConversationLogs,
  getUnresolvedQueries,
  resolveQuery,
  getFeedback,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getDashboardStats);
router.get('/logs', getConversationLogs);
router.get('/unresolved', getUnresolvedQueries);
router.put('/unresolved/:id/resolve', resolveQuery);
router.get('/feedback', getFeedback);

module.exports = router;
