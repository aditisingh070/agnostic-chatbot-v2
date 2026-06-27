const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    category: {
      type: String,
      enum: ['fees', 'exams', 'scholarships', 'timetable', 'admissions', 'general', 'events'],
      default: 'general',
    },
    fileUrl: {
      type: String,
    },
    fileName: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

noticeSchema.index({ title: 'text', content: 'text' });

module.exports = mongoose.model('Notice', noticeSchema);
