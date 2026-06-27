# PROJECT REPORT

## Language Agnostic Multilingual Campus Chatbot

---

## 1. Title Page Details

**Project Title:** Language Agnostic Multilingual Campus Chatbot  
**Project Type:** Major/Capstone Project  
**Domain:** Artificial Intelligence, Natural Language Processing, Web Development  
**Technology Stack:** React, Node.js, Express, MongoDB, OpenAI-compatible LLM APIs, NLP utilities  
**Institution Context:** Higher Education Student Support System

---

## 2. Certificate / Declaration (Template)

This is to certify that the project report entitled **“Language Agnostic Multilingual Campus Chatbot”** is a bona fide work carried out as part of the degree requirements. The work presented in this report is original and has not been submitted elsewhere for any award.

---

## 3. Acknowledgement (Template)

We express our sincere gratitude to our project guide, faculty members, and institution for continuous support and guidance. We also acknowledge peers and testers who provided feedback for improving the chatbot’s usability and response quality.

---

## 4. Abstract

Educational institutions handle a large volume of repetitive student queries related to admissions, fees, examinations, scholarships, hostel allocation, and administrative procedures. Traditional support channels such as phone calls, office visits, and notice boards are often delayed and inconsistent, especially for multilingual student communities.  

This project presents a **Language Agnostic Multilingual Campus Chatbot** that provides instant, policy-grounded student assistance through a web interface. The system combines a React frontend, Node.js/Express backend, MongoDB persistence, and LLM-driven response generation with retrieval from structured FAQs. It supports multilingual input, context-aware dialogue, fallback escalation for unresolved queries, and an admin dashboard for policy management.  

A key contribution of this project is the grounding of AI responses in institution-specific policy Q/A sets, reducing generic or incorrect answers. The admin panel enables continuous improvement through FAQ updates, unresolved query tracking, and resolution workflows. The interface is optimized with a dark theme, modern UX, and Markdown rendering for structured bot responses (lists, headings, links), improving readability for students.

---

## 5. Table of Contents

1. Title Page Details  
2. Certificate / Declaration  
3. Acknowledgement  
4. Abstract  
5. Table of Contents  
6. Introduction  
7. Problem Statement  
8. Objectives  
9. Scope and Limitations  
10. Requirement Analysis  
11. System Architecture  
12. Detailed Module Design  
13. Database Design  
14. API Design  
15. NLP and AI Workflow  
16. UI/UX Design and Enhancements  
17. Security Considerations  
18. Implementation Details  
19. Testing Strategy and Results  
20. Deployment and Execution  
21. Challenges Faced and Resolutions  
22. Outcomes and Impact  
23. Future Scope  
24. Conclusion  
25. References  
26. Appendix

---

## 6. Introduction

Campus support systems are expected to respond quickly to student questions, yet many institutions still rely on fragmented communication channels. As student intake grows and queries become more diverse, manual support becomes difficult to scale. Students also communicate in different languages and phrasing styles, which further complicates support workflows.

The proposed chatbot addresses these concerns by combining:

- multilingual student interaction,
- campus policy-grounded answer generation,
- escalation of uncertain cases to administrators,
- and an administrative control panel for maintaining institutional knowledge.

The project is designed for practical campus use, where policy consistency is more important than unrestricted open-domain conversation.

---

## 7. Problem Statement

The institution needs a scalable and intelligent assistant that:

1. Answers student doubts instantly.
2. Handles multilingual input and varied phrasing.
3. Provides reliable, policy-aligned responses.
4. Stores unresolved queries for human follow-up.
5. Enables admins to continuously update campus knowledge.

Without such a system, students face delays and inconsistent guidance, while administrative teams face repetitive query loads.

---

## 8. Objectives

### 8.1 Primary Objectives

- Build an end-to-end chatbot for campus student support.
- Support multilingual query handling.
- Integrate LLM responses with campus FAQ retrieval.
- Develop a complete admin dashboard for knowledge management.
- Implement unresolved query escalation workflow.

### 8.2 Secondary Objectives

- Improve response readability using structured rendering.
- Add analytics and logs for monitoring chatbot usage.
- Ensure secure admin access with JWT-based authentication.

---

## 9. Scope and Limitations

### 9.1 Scope

- Fees, admissions, scholarships, exams, timetable, hostel, contacts, and policy FAQs.
- Student-facing web chat interface.
- Admin controls for FAQs, notices, logs, feedback, unresolved queries.
- LLM provider flexibility (OpenAI-compatible endpoint and Gemini integration capability).

### 9.2 Limitations

- Quality of responses depends on quality and completeness of FAQ/policy data.
- Exact policy updates must be manually maintained by admin.
- Purely keyword/intent approaches may miss semantically similar queries if not tuned.
- Network/API dependency for third-party LLM providers.

---

## 10. Requirement Analysis

### 10.1 Functional Requirements

- Student can send chat messages and receive responses.
- System detects language (or uses preferred language).
- System retrieves relevant policy/FAQ content.
- System generates human-like but policy-grounded responses.
- System stores conversation logs and feedback.
- Admin can log in and manage FAQs/notices.
- Admin can review and resolve unresolved queries.

### 10.2 Non-Functional Requirements

- Response latency should remain practical for real-time chat.
- System should prevent common abuse (rate limiting).
- Admin actions must be authenticated and authorized.
- Data persistence should be reliable in MongoDB.

---

## 11. System Architecture

The project follows a layered architecture:

### 11.1 Presentation Layer

- **Frontend (React)**:
  - Student Chat Page
  - Admin Login
  - Admin Dashboard (Overview, FAQs, Notices, Logs, Unresolved, Feedback)

### 11.2 Application Layer

- **Backend (Node.js + Express)**:
  - API routes and controllers
  - NLP pipeline orchestration
  - Authentication and middleware
  - Response generation and escalation logic

### 11.3 Data Layer

- **MongoDB Collections**:
  - users
  - faqs
  - notices
  - conversationlogs
  - unresolvedqueries
  - feedback

---

## 12. Detailed Module Design

### 12.1 Chat Module

Key flow:
1. Validate and sanitize input.
2. Detect/resolve language.
3. Translate input to processing language.
4. Classify intent.
5. Retrieve context and FAQs.
6. Generate response through LLM/fallback.
7. Translate response back to user language.
8. Log conversation and escalation status.

### 12.2 Admin Module

- Dashboard statistics.
- FAQ CRUD operations.
- Notice publishing and management.
- Conversation logs with filters.
- Unresolved query resolution panel.
- Feedback monitoring.

### 12.3 Knowledge Module

- FAQ schema includes category and keywords.
- Search and retrieval strategy supports both text index and fallback scoring.
- Policy imports can be done through scripts.

### 12.4 Escalation Module

- Low-confidence answers are marked as unresolved.
- Entries include query, session, language, status, resolution metadata.
- Admin can resolve with corrective response notes.

---

## 13. Database Design

### 13.1 `User`
- name
- email
- password (hashed)
- role

### 13.2 `FAQ`
- question
- answer
- category
- keywords
- isActive
- viewCount
- createdBy

### 13.3 `ConversationLog`
- sessionId
- messages
- detectedLanguage
- detectedIntent
- wasEscalated
- metadata (IP/User-Agent)

### 13.4 `UnresolvedQuery`
- sessionId
- query
- originalQuery
- detectedLanguage
- status (`pending`, `in_review`, `resolved`)
- resolution
- resolvedBy
- resolvedAt

### 13.5 `Feedback`
- sessionId
- rating
- comment
- category

### 13.6 `Notice`
- title
- content
- category
- optional file attachment

---

## 14. API Design (Representative Endpoints)

### Public / Student APIs
- `POST /api/chat/message`
- `GET /api/chat/history/:sessionId`
- `POST /api/chat/feedback`
- `GET /api/faqs`
- `GET /api/notices`

### Admin APIs (JWT Protected)
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/admin/stats`
- `GET /api/admin/logs`
- `GET /api/admin/unresolved`
- `PUT /api/admin/unresolved/:id/resolve`
- `GET /api/admin/feedback`
- `POST/PUT/DELETE /api/faqs`
- `POST/DELETE /api/notices`

---

## 15. NLP and AI Workflow

### 15.1 Language Handling
- Detect language from input.
- Translate to English for consistent processing.
- Translate back to student language after answer generation.

### 15.2 Intent Classification
Intent domains:
- fees
- exams
- scholarships
- timetable
- admissions
- admin
- general/unknown

### 15.3 FAQ Retrieval
- Try text-based query retrieval from MongoDB.
- If text-index retrieval is limited, fallback scoring checks:
  - keyword overlap,
  - token overlap in question/answer,
  - phrase match relevance.

### 15.4 LLM Response Generation
- Build system prompt with retrieved FAQ context.
- Use configured provider and model.
- Prefer policy-consistent phrasing.
- Return fallback only when relevant content is unavailable.

### 15.5 Provider Configuration
Supported by configuration:
- OpenAI-compatible endpoint (including OpenRouter base URL).
- Gemini path available through provider toggle.

---

## 16. UI/UX Design and Enhancements

### 16.1 Student Chat UI
- Responsive chat layout.
- Quick question chips.
- Language selector.
- Typing indicator.
- Intent and escalation tags.
- Session reset option.

### 16.2 Admin UI
- Sidebar navigation.
- Overview analytics.
- FAQ manager for policy updates.
- Unresolved queue and resolution flow.
- Back-to-chat and logout usability controls.

### 16.3 Theming and Branding
- Dark theme introduced for visual comfort.
- Header branding with institution logo integration.

### 16.4 Structured Response Rendering
- Bot responses now render using Markdown (GFM).
- Bullet points, bold labels, and links are presented cleanly.
- Improves readability for contact lists and process steps.

---

## 17. Security Considerations

- JWT-based admin authentication.
- Password hashing with secure library.
- Helmet headers for secure HTTP defaults.
- Input sanitization (XSS and NoSQL injection prevention).
- Rate limiting to mitigate abuse.
- Secrets stored in environment variables.
- `.env` excluded from version control.

---

## 18. Implementation Details

### 18.1 Backend Technologies
- Node.js
- Express
- Mongoose
- OpenAI SDK and provider-compatible interfaces
- Optional Gemini SDK
- Additional middleware: rate limiter, sanitizer, logger

### 18.2 Frontend Technologies
- React
- React Router
- Axios
- CSS modules
- React Hot Toast
- React Markdown + remark-gfm
- Recharts (admin analytics visualizations)

### 18.3 Project Enhancements Completed

- Policy Q/A ingestion from provided capstone dataset.
- Additional institutional contact data ingestion from provided PDF.
- Unresolved query admin workflow improvements.
- Pending unresolved count badge in admin navigation.
- Improved conversational prompt style and response parameters.
- Markdown rendering for structured answer display.

---

## 19. Testing Strategy and Results

### 19.1 Unit-Level Checks
- Input validation in controllers.
- API response contract checks.
- Error-handling branch checks.

### 19.2 Integration Checks
- End-to-end flow: student message -> retrieval -> response.
- Authentication flow for admin routes.
- FAQ CRUD and unresolved resolution verification.

### 19.3 Runtime Verification
- Health endpoint validated.
- Database connectivity verified (`connected` state).
- Policy import scripts validated with MongoDB connectivity.

### 19.4 UI Validation
- Theme consistency and responsive behavior.
- Markdown rendering for structured responses.
- Admin page navigation and action controls.

---

## 20. Deployment and Execution

### 20.1 Local Execution
Backend:
```bash
cd backend
npm install
npm run dev
```

Frontend:
```bash
cd frontend
npm install
npm start
```

### 20.2 Environment Setup (Backend)
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `AI_PROVIDER`
- `OPENAI_API_KEY`
- `OPENAI_BASE_URL` (if provider-compatible routing is used)
- `OPENAI_MODEL`

### 20.3 Data Import
```bash
cd backend
npm run import:capstone
```

This imports institution-specific FAQs and policy contact entries into MongoDB.

---

## 21. Challenges Faced and Resolutions

### Challenge 1: Inconsistent policy answers
**Cause:** generic LLM responses without sufficient grounding.  
**Resolution:** enforce FAQ retrieval first and strengthen fallback retrieval scoring.

### Challenge 2: Database connectivity confusion
**Cause:** local Mongo service not available / URI formatting issues.  
**Resolution:** connect to MongoDB Atlas with correct URI format and encoded password.

### Challenge 3: Port conflicts (`EADDRINUSE`)
**Cause:** multiple backend instances running.  
**Resolution:** detect and terminate stale processes, then restart backend cleanly.

### Challenge 4: Poor readability of structured responses
**Cause:** plain text rendering collapses list-style output.  
**Resolution:** integrate Markdown rendering (`react-markdown` + `remark-gfm`).

---

## 22. Outcomes and Impact

The project achieved the following practical outcomes:

- Students can obtain policy information instantly in a conversational format.
- Institution-specific FAQs are now directly integrated and retrievable.
- Admin teams can resolve unanswered queries and improve knowledge continuously.
- Structured and readable responses reduce confusion in procedural topics.
- The architecture supports future expansion to additional campuses and policies.

---

## 23. Future Scope

1. Semantic vector retrieval (RAG) for better long-document policy grounding.
2. Fine-grained role-based answers (program/year specific).
3. Automatic policy update ingestion from official notices/PDFs.
4. Voice input/output support for accessibility.
5. Multi-tenant architecture for multiple institutions.
6. Mobile app interface and notification workflows.
7. Advanced analytics dashboards with trend forecasting.

---

## 24. Conclusion

The **Language Agnostic Multilingual Campus Chatbot** demonstrates a practical AI solution for institutional student support. By integrating multilingual processing, policy-grounded retrieval, LLM-based response generation, and admin resolution workflows, the system balances conversational quality with policy reliability. The project is not only technically functional but operationally useful, with clear pathways for scaling and continuous improvement in real campus environments.

---

## 25. References

1. Node.js Documentation  
2. Express.js Documentation  
3. React Documentation  
4. MongoDB Documentation  
5. OpenAI API / OpenAI-compatible API Specifications  
6. Google Generative AI SDK Documentation  
7. OWASP Input Validation and Security Best Practices  
8. Research literature on Retrieval-Augmented Generation (RAG) and Educational Chatbots

---

## 26. Appendix

### 26.1 Default Admin Credentials (development)
- Email: `admin@campus.edu`
- Password: `Admin@123456`

### 26.2 Sample Student Query Categories
- Fees and Payment
- Scholarships
- Admissions and Documents
- Hostel and Emergency Contacts
- Exam and Timetable
- EDU Revolution and Co-curricular Policies

### 26.3 Notes for Submission
- Replace template sections (certificate/acknowledgement) with institution-approved text.
- Add team member names, roll numbers, and guide details on the title page.
- Add screenshots of:
  - student chat UI,
  - admin dashboard,
  - unresolved query page,
  - FAQ manager,
  - health endpoint / database-connected proof.

