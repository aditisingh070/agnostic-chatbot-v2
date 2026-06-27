const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    category: {
      type: String,
      enum: ['helpful', 'not_helpful', 'incorrect', 'incomplete', 'other'],
      default: 'other',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
