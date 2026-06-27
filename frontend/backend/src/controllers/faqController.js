const FAQ = require('../models/FAQ');
const { sendSuccess, sendError } = require('../utils/response');

const getAllFAQs = async (req, res) => {
  try {
    const { category, page = 1, limit = 20, search } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;

    let query = FAQ.find(filter);

    if (search) {
      query = FAQ.find({ ...filter, $text: { $search: search } }, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const total = await FAQ.countDocuments(filter);
    const faqs = await query.skip((page - 1) * limit).limit(parseInt(limit));

    return sendSuccess(res, 200, 'FAQs retrieved', {
      faqs,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve FAQs');
  }
};

const createFAQ = async (req, res) => {
  try {
    const faq = await FAQ.create({ ...req.body, createdBy: req.user._id });
    return sendSuccess(res, 201, 'FAQ created successfully', { faq });
  } catch (error) {
    return sendError(res, 500, 'Failed to create FAQ');
  }
};

const updateFAQ = async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!faq) return sendError(res, 404, 'FAQ not found');

    return sendSuccess(res, 200, 'FAQ updated successfully', { faq });
  } catch (error) {
    return sendError(res, 500, 'Failed to update FAQ');
  }
};

const deleteFAQ = async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });

    if (!faq) return sendError(res, 404, 'FAQ not found');

    return sendSuccess(res, 200, 'FAQ deleted successfully');
  } catch (error) {
    return sendError(res, 500, 'Failed to delete FAQ');
  }
};

module.exports = { getAllFAQs, createFAQ, updateFAQ, deleteFAQ };
