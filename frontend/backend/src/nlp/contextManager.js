const sessions = new Map();

const SESSION_TTL_MS = 30 * 60 * 1000;

const getSession = (sessionId) => {
  const session = sessions.get(sessionId);
  if (!session) return null;

  if (Date.now() - session.lastActivity > SESSION_TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }

  return session;
};

const createSession = (sessionId, language = 'en') => {
  const session = {
    sessionId,
    language,
    messages: [],
    lastIntent: null,
    lastActivity: Date.now(),
    createdAt: Date.now(),
  };
  sessions.set(sessionId, session);
  return session;
};

const getOrCreateSession = (sessionId, language = 'en') => {
  return getSession(sessionId) || createSession(sessionId, language);
};

const addMessage = (sessionId, role, content, originalContent = null) => {
  const session = getOrCreateSession(sessionId);
  session.messages.push({
    role,
    content,
    originalContent,
    timestamp: new Date(),
  });
  session.lastActivity = Date.now();

  if (session.messages.length > 20) {
    session.messages = session.messages.slice(-20);
  }

  return session;
};

const updateIntent = (sessionId, intent) => {
  const session = getOrCreateSession(sessionId);
  session.lastIntent = intent;
  session.lastActivity = Date.now();
};

const getConversationHistory = (sessionId, limit = 12) => {
  const session = getSession(sessionId);
  if (!session) return [];
  return session.messages.slice(-limit);
};

const clearSession = (sessionId) => {
  sessions.delete(sessionId);
};

setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.lastActivity > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 5 * 60 * 1000);

module.exports = {
  getOrCreateSession,
  addMessage,
  updateIntent,
  getConversationHistory,
  clearSession,
};
