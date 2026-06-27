const Notice = require('../models/Notice');
const path = require('path');
const { sendSuccess, sendError } = require('../utils/response');

const getAllNotices = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;

    filter.$or = [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: new Date() } }];

    const total = await Notice.countDocuments(filter);
    const notices = await Notice.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('createdBy', 'name');

    return sendSuccess(res, 200, 'Notices retrieved', {
      notices,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve notices');
  }
};

const createNotice = async (req, res) => {
  try {
    const noticeData = { ...req.body, createdBy: req.user._id };

    if (req.file) {
      noticeData.fileUrl = `/uploads/${req.file.filename}`;
      noticeData.fileName = req.file.originalname;
    }

    const notice = await Notice.create(noticeData);
    return sendSuccess(res, 201, 'Notice created successfully', { notice });
  } catch (error) {
    return sendError(res, 500, 'Failed to create notice');
  }
};

const updateNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!notice) return sendError(res, 404, 'Notice not found');

    return sendSuccess(res, 200, 'Notice updated successfully', { notice });
  } catch (error) {
    return sendError(res, 500, 'Failed to update notice');
  }
};

const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });

    if (!notice) return sendError(res, 404, 'Notice not found');

    return sendSuccess(res, 200, 'Notice deleted successfully');
  } catch (error) {
    return sendError(res, 500, 'Failed to delete notice');
  }
};

module.exports = { getAllNotices, createNotice, updateNotice, deleteNotice };
