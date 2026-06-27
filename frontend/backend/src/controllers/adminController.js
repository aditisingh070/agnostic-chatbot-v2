const ConversationLog = require('../models/ConversationLog');
const UnresolvedQuery = require('../models/UnresolvedQuery');
const Feedback = require('../models/Feedback');
const FAQ = require('../models/FAQ');
const { sendSuccess, sendError } = require('../utils/response');

const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalConversations,
      todayConversations,
      unresolvedCount,
      escalatedCount,
      totalFAQs,
      avgRating,
      intentDistribution,
      languageDistribution,
      dailyActivity,
    ] = await Promise.all([
      ConversationLog.countDocuments(),
      ConversationLog.countDocuments({ createdAt: { $gte: today } }),
      UnresolvedQuery.countDocuments({ status: 'pending' }),
      ConversationLog.countDocuments({ wasEscalated: true }),
      FAQ.countDocuments({ isActive: true }),
      Feedback.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]),
      ConversationLog.aggregate([
        { $group: { _id: '$detectedIntent', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ConversationLog.aggregate([
        { $group: { _id: '$detectedLanguage', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ConversationLog.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 7 },
      ]),
    ]);

    return sendSuccess(res, 200, 'Dashboard stats retrieved', {
      totalConversations,
      todayConversations,
      unresolvedCount,
      escalatedCount,
      totalFAQs,
      averageRating: avgRating[0]?.avg?.toFixed(1) || 0,
      intentDistribution,
      languageDistribution,
      dailyActivity: dailyActivity.reverse(),
    });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve dashboard stats');
  }
};

const getConversationLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, intent, language, escalated } = req.query;
    const filter = {};

    if (intent) filter.detectedIntent = intent;
    if (language) filter.detectedLanguage = language;
    if (escalated !== undefined) filter.wasEscalated = escalated === 'true';

    const total = await ConversationLog.countDocuments(filter);
    const logs = await ConversationLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    return sendSuccess(res, 200, 'Logs retrieved', {
      logs,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve logs');
  }
};

const getUnresolvedQueries = async (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'pending' } = req.query;
    const filter = { status };

    const total = await UnresolvedQuery.countDocuments(filter);
    const queries = await UnresolvedQuery.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('resolvedBy', 'name');

    return sendSuccess(res, 200, 'Unresolved queries retrieved', {
      queries,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve unresolved queries');
  }
};

const resolveQuery = async (req, res) => {
  try {
    const { resolution } = req.body;
    const query = await UnresolvedQuery.findByIdAndUpdate(
      req.params.id,
      {
        status: 'resolved',
        resolution,
        resolvedBy: req.user._id,
        resolvedAt: new Date(),
      },
      { new: true }
    );

    if (!query) return sendError(res, 404, 'Query not found');

    return sendSuccess(res, 200, 'Query resolved successfully', { query });
  } catch (error) {
    return sendError(res, 500, 'Failed to resolve query');
  }
};

const getFeedback = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total = await Feedback.countDocuments();
    const feedback = await Feedback.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    return sendSuccess(res, 200, 'Feedback retrieved', {
      feedback,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve feedback');
  }
};

module.exports = {
  getDashboardStats,
  getConversationLogs,
  getUnresolvedQueries,
  resolveQuery,
  getFeedback,
};
