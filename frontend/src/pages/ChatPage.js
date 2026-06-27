import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatAPI } from '../services/api';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './ChatPage.module.css';
import lpuLogo from '../assets/lpu-logo.png';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  { code: 'ur', label: 'اردو' },
];

const QUICK_QUESTIONS = [
  'What is the fee payment deadline?',
  'When are semester exams?',
  'How to apply for scholarship?',
  'Where can I find the timetable?',
  'How to get bonafide certificate?',
];

const INTENT_COLORS = {
  fees: '#f59e0b',
  exams: '#8b5cf6',
  scholarships: '#10b981',
  timetable: '#3b82f6',
  admissions: '#ec4899',
  admin: '#64748b',
  general: '#06b6d4',
  unknown: '#94a3b8',
};

function TypingIndicator() {
  return (
    <div className={styles.typingIndicator}>
      <span />
      <span />
      <span />
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`${styles.messageRow} ${isUser ? styles.userRow : styles.botRow}`}>
      {!isUser && <div className={styles.botAvatarSmall}>AI</div>}
      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.botBubble}`}>
        <div className={styles.markdown}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ node, ...props }) => (
                <a
                  {...props}
                  target="_blank"
                  rel="noreferrer noopener"
                />
              ),
            }}
          >
            {msg.content || ''}
          </ReactMarkdown>
        </div>
        {msg.intent && msg.intent !== 'unknown' && (
          <span
            className={styles.intentTag}
            style={{ background: INTENT_COLORS[msg.intent] + '22', color: INTENT_COLORS[msg.intent] }}
          >
            {msg.intent}
          </span>
        )}
        {msg.wasEscalated && (
          <span className={styles.escalatedTag}>Forwarded to Support Team</span>
        )}
        <span className={styles.timestamp}>
          {new Date(msg.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'bot',
      content:
        'Hello! I am your Campus Assistant. I can help you with fees, exams, scholarships, timetables, and administrative procedures. How can I help you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(
    () => localStorage.getItem('chatSessionId') || uuidv4()
  );
  const [language, setLanguage] = useState('en');
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('chatSessionId', sessionId);
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = useCallback(
    async (text) => {
      const messageText = (text || input).trim();
      if (!messageText || isTyping) return;

      const userMsg = {
        id: Date.now(),
        role: 'user',
        content: messageText,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setIsTyping(true);

      try {
        const res = await chatAPI.sendMessage(messageText, sessionId, language);
        const botMsg = {
          id: Date.now() + 1,
          role: 'bot',
          content: res.data.response,
          intent: res.data.intent,
          wasEscalated: res.data.wasEscalated,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMsg]);

        if (res.data.wasEscalated) {
          setTimeout(() => setShowFeedback(true), 1500);
        }
      } catch {
        toast.error('Failed to send message. Please try again.');
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            role: 'bot',
            content:
              'Sorry, I encountered an error. Please try again in a moment.',
            timestamp: new Date(),
          },
        ]);
      } finally {
        setIsTyping(false);
        inputRef.current?.focus();
      }
    },
    [input, sessionId, language, isTyping]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const submitFeedback = async () => {
    if (!feedbackRating) return toast.error('Please select a rating');
    try {
      await chatAPI.submitFeedback({ sessionId, rating: feedbackRating });
      toast.success('Thank you for your feedback!');
      setShowFeedback(false);
      setFeedbackRating(0);
    } catch {
      toast.error('Failed to submit feedback');
    }
  };

  const clearChat = () => {
    localStorage.removeItem('chatSessionId');
    window.location.reload();
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.botAvatar}>
            <img className={styles.brandLogo} src={lpuLogo} alt="LPU logo" />
          </div>
          <div>
            <h1 className={styles.title}>Campus Assistant</h1>
            <p className={styles.subtitle}>
              <span className={styles.onlineDot} />
              Online &mdash; Multilingual Support
            </p>
          </div>
        </div>
        <div className={styles.headerRight}>
          <select
            className={styles.langSelect}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            title="Select preferred language"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button className={styles.clearBtn} onClick={clearChat} title="Start new chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
            </svg>
          </button>
          <a href="/admin/login" className={styles.adminLink}>Admin</a>
        </div>
      </header>

      <div className={styles.quickQuestions}>
        <span className={styles.quickLabel}>Quick:</span>
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            className={styles.quickBtn}
            onClick={() => sendMessage(q)}
            disabled={isTyping}
          >
            {q}
          </button>
        ))}
      </div>

      <div className={styles.messagesArea}>
        {messages.map((msg) => (
          <Message key={msg.id} msg={msg} />
        ))}
        {isTyping && (
          <div className={`${styles.messageRow} ${styles.botRow}`}>
            <div className={styles.botAvatarSmall}>AI</div>
            <div className={`${styles.bubble} ${styles.botBubble}`}>
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {showFeedback && (
        <div className={styles.feedbackBar}>
          <span className={styles.feedbackLabel}>Rate this conversation:</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              className={`${styles.star} ${feedbackRating >= star ? styles.starActive : ''}`}
              onClick={() => setFeedbackRating(star)}
            >
              ★
            </button>
          ))}
          <button className={styles.submitFeedback} onClick={submitFeedback}>
            Submit
          </button>
          <button
            className={styles.closeFeedback}
            onClick={() => setShowFeedback(false)}
          >
            ✕
          </button>
        </div>
      )}

      <div className={styles.inputArea}>
        <textarea
          ref={inputRef}
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about fees, exams, scholarships..."
          rows={1}
          maxLength={1000}
        />
        <button
          className={styles.sendBtn}
          onClick={() => sendMessage()}
          disabled={!input.trim() || isTyping}
          title="Send message"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="20"
            height="20"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      </div>
    </div>
  );
}
