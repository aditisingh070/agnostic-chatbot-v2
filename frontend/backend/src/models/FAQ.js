const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['fees', 'exams', 'scholarships', 'timetable', 'admissions', 'general', 'admin'],
      default: 'general',
    },
    keywords: [
      {
        type: String,
        lowercase: true,
        trim: true,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

faqSchema.index({ keywords: 1, category: 1 });
faqSchema.index({ question: 'text', answer: 'text', keywords: 'text' });

module.exports = mongoose.model('FAQ', faqSchema);
