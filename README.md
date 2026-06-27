# Language Agnostic Multilingual Campus Chatbot

A production-ready AI-powered chatbot for educational institutions that handles multilingual student queries about fees, exams, scholarships, timetables, and administrative procedures.

---

## System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                            │
│   Student Chat UI (React)    Admin Dashboard (React)         │
└──────────────────────────┬───────────────────────────────────┘
                           │ REST API
┌──────────────────────────▼───────────────────────────────────┐
│              Node.js + Express API (Port 5000)               │
│   Rate Limiting │ JWT Auth │ Input Sanitization │ CORS       │
└────────┬─────────────────┬──────────────────────┬────────────┘
         │                 │                      │
    /api/chat         /api/admin            /api/auth
         │
┌────────▼─────────────────────────────────────────────────────┐
│                      NLP PIPELINE                            │
│  1. Language Detection (franc)                               │
│  2. Translate to English (Google Translate API)              │
│  3. Intent Classification (keyword matching)                 │
│  4. Context Retrieval (in-memory session store)              │
│  5. Response Generation (OpenAI GPT / FAQ lookup)            │
│  6. Back-Translation to User Language                        │
│  7. Confidence Check → Escalate if < threshold               │
└────────┬─────────────────────────────────────────────────────┘
         │
┌────────▼─────────────────────────────────────────────────────┐
│                    MongoDB Database                          │
│  FAQs │ Notices │ Users │ ConversationLogs │ Feedback        │
│  UnresolvedQueries                                           │
└──────────────────────────────────────────────────────────────┘
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/chat/message | No | Send a chat message |
| GET | /api/chat/history/:sessionId | No | Get conversation history |
| POST | /api/chat/feedback | No | Submit rating feedback |
| POST | /api/auth/login | No | Admin login |
| GET | /api/auth/me | JWT | Get current user |
| GET | /api/faqs | No | Get all FAQs |
| POST | /api/faqs | Admin | Create FAQ |
| PUT | /api/faqs/:id | Admin | Update FAQ |
| DELETE | /api/faqs/:id | Admin | Delete FAQ |
| GET | /api/notices | No | Get all notices |
| POST | /api/notices | Admin | Create notice (with file) |
| DELETE | /api/notices/:id | Admin | Delete notice |
| GET | /api/admin/stats | Admin | Dashboard analytics |
| GET | /api/admin/logs | Admin | Conversation logs |
| GET | /api/admin/unresolved | Admin | Unresolved queries |
| PUT | /api/admin/unresolved/:id/resolve | Admin | Resolve a query |
| GET | /api/admin/feedback | Admin | View feedback |

---

## Project Structure

```
CHATBOT/
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── chatController.js
│   │   │   ├── faqController.js
│   │   │   ├── noticeController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   ├── rateLimiter.js
│   │   │   └── validate.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── FAQ.js
│   │   │   ├── Notice.js
│   │   │   ├── ConversationLog.js
│   │   │   ├── UnresolvedQuery.js
│   │   │   └── Feedback.js
│   │   ├── nlp/
│   │   │   ├── languageDetector.js
│   │   │   ├── translator.js
│   │   │   ├── intentClassifier.js
│   │   │   ├── contextManager.js
│   │   │   └── responseGenerator.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── chatRoutes.js
│   │   │   ├── faqRoutes.js
│   │   │   ├── noticeRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── utils/
│   │   │   ├── logger.js
│   │   │   ├── response.js
│   │   │   └── seeder.js
│   │   └── server.js
│   ├── uploads/
│   ├── logs/
│   ├── .env
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── context/AuthContext.js
│   │   ├── pages/
│   │   │   ├── ChatPage.js + .module.css
│   │   │   ├── AdminLogin.js + .module.css
│   │   │   └── AdminDashboard.js + .module.css
│   │   ├── services/api.js
│   │   ├── App.js
│   │   └── index.js
│   ├── .env
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## Running Locally

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Git

### Step 1 — Backend Setup

```bash
cd backend
npm install
```

Edit `.env` and set your API keys:
```
MONGODB_URI=mongodb://localhost:27017/campus_chatbot
OPENAI_API_KEY=sk-...          # Optional but recommended
GOOGLE_TRANSLATE_API_KEY=...   # Optional
```

Seed the database (creates admin user + 10 sample FAQs):
```bash
npm run seed
```

Start the backend:
```bash
npm run dev
```

Backend runs at: **http://localhost:5000**

### Step 2 — Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: **http://localhost:3000**

### Default Admin Credentials
- **Email:** admin@campus.edu
- **Password:** Admin@123456

---

## Deploying with Docker

```bash
# From project root
docker-compose up --build -d

# Seed the database
docker exec campus_chatbot_backend node src/utils/seeder.js

# View logs
docker-compose logs -f backend
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

---

## Features

- **Multilingual Support** — Detects 11+ languages, translates to English for processing, responds in user's language
- **Intent Recognition** — Classifies queries into: fees, exams, scholarships, timetable, admissions, admin, general
- **Context Memory** — 30-minute session-based conversation memory with 20-message history
- **OpenAI Integration** — GPT-3.5-turbo for intelligent responses (falls back to FAQ lookup if no API key)
- **Fallback Escalation** — Low-confidence queries are forwarded to support and stored for admin review
- **Admin Dashboard** — Full CRUD for FAQs, notice publishing, conversation logs, analytics charts
- **Rate Limiting** — 100 requests per 15 minutes per IP
- **Security** — JWT auth, input sanitization, MongoDB injection prevention, Helmet headers

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| MONGODB_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Secret for JWT signing |
| OPENAI_API_KEY | No | Enables AI responses |
| GOOGLE_TRANSLATE_API_KEY | No | Enables translation |
| ADMIN_EMAIL | Yes | Initial admin email |
| ADMIN_PASSWORD | Yes | Initial admin password |
| CONFIDENCE_THRESHOLD | No | Default: 0.6 |

---

## Future Improvements

1. **RAG with Vector DB** — Embed uploaded PDFs into Pinecone/ChromaDB for document-based Q&A
2. **Bhashini API** — India's government NLP API for better regional language support
3. **WhatsApp Integration** — Twilio API for WhatsApp-based student support
4. **Fine-tuned LLM** — Train Mistral 7B on campus-specific data for offline inference
5. **Voice Input** — Web Speech API for voice-to-text queries
6. **Email Notifications** — Auto-notify students when unresolved queries are resolved
7. **Analytics Export** — CSV/PDF export of conversation reports
8. **Multi-campus Tenancy** — Serve multiple institutions from one deployment
9. **Mobile App** — React Native wrapper for iOS/Android
10. **Accessibility** — WCAG 2.1 compliance, screen reader support

---

*Built as a Final Year Computer Science Project — Language Agnostic Multilingual Campus Chatbot*
