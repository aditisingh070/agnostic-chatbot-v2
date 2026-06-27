const { v4: uuidv4 } = require('uuid');
const xss = require('xss');
const { detectLanguage } = require('../nlp/languageDetector');
const { translateToEnglish, translateFromEnglish } = require('../nlp/translator');
const { classifyIntent } = require('../nlp/intentClassifier');
const { generateResponse } = require('../nlp/responseGenerator');
const {
  getOrCreateSession,
  addMessage,
  updateIntent,
  getConversationHistory,
} = require('../nlp/contextManager');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../utils/logger');

const CONFIDENCE_THRESHOLD = parseFloat(process.env.CONFIDENCE_THRESHOLD) || 0.6;

const isDbConnected = () => {
  try {
    const mongoose = require('mongoose');
    return mongoose.connection.readyState === 1;
  } catch {
    return false;
  }
};

const tryDbOp = async (fn) => {
  if (!isDbConnected()) return null;
  try {
    return await fn();
  } catch (err) {
    logger.warn(`DB operation skipped: ${err.message}`);
    return null;
  }
};

const sendMessage = async (req, res) => {
  try {
    const { message, sessionId: clientSessionId, preferredLanguage } = req.body;

    if (!message || message.trim() === '') {
      return sendError(res, 400, 'Message cannot be empty');
    }

    const sanitizedMessage = xss(message.trim());
    const sessionId = clientSessionId || uuidv4();

    const detectedLang = preferredLanguage || detectLanguage(sanitizedMessage);
    getOrCreateSession(sessionId, detectedLang);

    const englishMessage = await translateToEnglish(sanitizedMessage, detectedLang);

    const { intent, confidence } = classifyIntent(englishMessage);
    updateIntent(sessionId, intent);

    const conversationHistory = getConversationHistory(sessionId);
    addMessage(sessionId, 'user', englishMessage, sanitizedMessage);

    let botResponse;
    let wasEscalated = false;

    const { response, source } = await generateResponse(
      englishMessage,
      intent,
      conversationHistory
    );

    if (source === 'fallback' && confidence < CONFIDENCE_THRESHOLD) {
      wasEscalated = true;
      await tryDbOp(async () => {
        const UnresolvedQuery = require('../models/UnresolvedQuery');
        await UnresolvedQuery.create({
          sessionId,
          query: englishMessage,
          originalQuery: sanitizedMessage,
          detectedLanguage: detectedLang,
        });
      });
      botResponse =
        'I am not fully confident about the answer to your query. I am forwarding it to our support team who will get back to you shortly. Is there anything else I can help you with?';
    } else {
      botResponse = response;
    }

    const translatedResponse = await translateFromEnglish(botResponse, detectedLang);
    addMessage(sessionId, 'bot', botResponse, translatedResponse);

    await tryDbOp(async () => {
      await saveConversationLog(
        sessionId,
        sanitizedMessage,
        translatedResponse,
        detectedLang,
        intent,
        wasEscalated,
        req
      );
    });

    return sendSuccess(res, 200, 'Message processed', {
      sessionId,
      response: translatedResponse,
      detectedLanguage: detectedLang,
      intent,
      wasEscalated,
    });
  } catch (error) {
    logger.error(`Chat controller error: ${error.message}\n${error.stack}`);
    return sendError(res, 500, 'Failed to process message');
  }
};

const saveConversationLog = async (sessionId, userMsg, botMsg, lang, intent, escalated, req) => {
  const ConversationLog = require('../models/ConversationLog');
  let log = await ConversationLog.findOne({ sessionId });

  if (!log) {
    log = new ConversationLog({
      sessionId,
      detectedLanguage: lang,
      detectedIntent: intent,
      wasEscalated: escalated,
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
      messages: [],
    });
  }

  log.messages.push({ role: 'user', content: userMsg, timestamp: new Date() });
  log.messages.push({ role: 'bot', content: botMsg, timestamp: new Date() });
  log.detectedIntent = intent;
  log.wasEscalated = escalated;

  await log.save();
};

const getHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const dbHistory = await tryDbOp(async () => {
      const ConversationLog = require('../models/ConversationLog');
      return await ConversationLog.findOne({ sessionId });
    });

    if (!dbHistory) {
      const memHistory = getConversationHistory(sessionId);
      return sendSuccess(res, 200, 'History retrieved', {
        messages: memHistory.map((m) => ({
          role: m.role,
          content: m.originalContent || m.content,
          timestamp: m.timestamp,
        })),
      });
    }

    return sendSuccess(res, 200, 'History retrieved', { messages: dbHistory.messages });
  } catch (error) {
    return sendError(res, 500, 'Failed to retrieve history');
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { sessionId, rating, comment, category } = req.body;

    const saved = await tryDbOp(async () => {
      const Feedback = require('../models/Feedback');
      return await Feedback.create({ sessionId, rating, comment, category });
    });

    if (!saved) {
      logger.info(`Feedback received (not saved — DB unavailable): rating=${rating}`);
    }

    return sendSuccess(res, 201, 'Feedback submitted successfully');
  } catch (error) {
    return sendError(res, 500, 'Failed to submit feedback');
  }
};

module.exports = { sendMessage, getHistory, submitFeedback };
