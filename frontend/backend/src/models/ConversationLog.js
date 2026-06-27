const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'bot'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  originalContent: {
    type: String,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const conversationLogSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    messages: [messageSchema],
    detectedLanguage: {
      type: String,
      default: 'en',
    },
    detectedIntent: {
      type: String,
      enum: ['fees', 'exams', 'scholarships', 'timetable', 'admissions', 'general', 'unknown'],
      default: 'unknown',
    },
    wasEscalated: {
      type: Boolean,
      default: false,
    },
    userAgent: {
      type: String,
    },
    ipAddress: {
      type: String,
    },
    feedbackRating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ConversationLog', conversationLogSchema);
