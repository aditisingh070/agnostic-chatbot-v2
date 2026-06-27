const mongoose = require('mongoose');

const unresolvedQuerySchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
    },
    query: {
      type: String,
      required: true,
    },
    originalQuery: {
      type: String,
    },
    detectedLanguage: {
      type: String,
      default: 'en',
    },
    status: {
      type: String,
      enum: ['pending', 'in_review', 'resolved'],
      default: 'pending',
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    resolution: {
      type: String,
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UnresolvedQuery', unresolvedQuerySchema);
