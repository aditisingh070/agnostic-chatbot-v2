# Chapter: Language-Agnostic Multilingual Campus Chatbot (Policy-Grounded AI Assistance)

## Abstract
This chapter presents the design and implementation of a language-agnostic, multilingual campus chatbot built for educational institutions. The system enables students to ask questions in multiple languages about fees, admissions, examinations, scholarships, timetables, hostel accommodation, and administrative processes. Unlike a conventional general-purpose chatbot, the proposed system is grounded in institutional policy and knowledge-base content, ensuring that answers remain consistent with the campus rules. The architecture combines language detection, translation, intent-aware FAQ retrieval, conversation context, and large language model (LLM) generation. An admin dashboard provides knowledge base management and a workflow for unresolved or low-confidence queries. The user interface is optimized for readability with modern styling, theming, and Markdown-based response rendering.

## 1. Introduction
Educational institutions often receive repetitive student questions: fee deadlines, exam schedules, scholarship eligibility, hostel allotment processes, and certificate issuance steps. When students rely on scattered announcements, PDFs, or office visits, the process becomes slow and inconsistent. A campus chatbot improves accessibility by responding instantly and consistently, reducing the load on staff while maintaining institutional correctness.

However, building a campus chatbot that feels “smart” and helpful is not trivial. The system must:

1. Understand the student’s language.
2. Interpret the question in terms of institutional topics.
3. Provide accurate, policy-aligned responses.
4. Handle cases where the answer is uncertain by escalating appropriately.
5. Allow admins to continuously update policy and correct errors.

To satisfy these needs, the project implements a policy-grounded architecture. The chatbot does not rely purely on LLM “hallucinations.” Instead, it retrieves relevant FAQ entries and campus policy text, then uses an LLM to rewrite and respond naturally, following the retrieved content. This approach balances the flexibility of LLMs with the reliability of institutional knowledge.

## 2. Problem Statement and Objectives
### Problem Statement
Students frequently need clarity on campus policies and procedures. Their questions may arrive in many Indian languages or in informal phrasing. Institutional knowledge is stored in a mix of documents and past FAQs. Students require answers that are:
* accurate,
* consistent with official rules,
* easy to read,
* and available without delay.

### Objectives
The system aims to:
* provide multilingual student support using automatic language detection and translation,
* classify queries into policy domains (fees, exams, scholarships, hostel, admissions, admin, etc.),
* retrieve relevant FAQ entries from a knowledge base (MongoDB),
* generate responses using an LLM provider (OpenAI-compatible interface; can route to OpenRouter),
* back-translate answers to the student’s preferred language,
* support admin tools to manage FAQs and review unresolved queries,
* and present answers in a readable structured format (Markdown rendering).

## 3. System Requirements
### Functional Requirements
1. Student chat interface with multilingual language selection (optional) and chat session continuity.
2. Backend API endpoints for student messages, conversation history, FAQ retrieval, notices, admin dashboard metrics, unresolved query workflow, and feedback submission.
3. Knowledge-base management (create/update/delete FAQs) through an admin dashboard.
4. Escalation mechanism for low-confidence answers and tracking unresolved queries.
5. Optional ingestion of institution policy content (Q/A data and contact lists).

### Non-Functional Requirements
1. Security: JWT authentication for admin endpoints, input sanitization, and protective middleware.
2. Performance: rate limiting to prevent abuse and ensure stable responses.
3. Reliability: safe fallbacks when LLM keys are missing or retrieval is limited.
4. Maintainability: modular components for NLP pipeline, retrieval, and generation.

## 4. High-Level Architecture
The system uses a 3-layer architecture:

### 4.1 Client Layer
* **Student Chat UI (React)**: The chat page displays conversation bubbles, intent tags, typing indicators, and feedback prompts. The UI supports a modern dark theme and shows structured Markdown responses for better readability.
* **Admin Dashboard (React)**: Admin pages include Overview analytics, FAQ Manager, Notices, Conversation Logs, Unresolved Queries, and Feedback viewing. Admin can review pending unresolved queries and mark them as resolved with an optional resolution text.

### 4.2 Backend Layer (Node.js + Express)
The backend exposes REST APIs and contains the NLP pipeline and business logic:
* Input validation and sanitization.
* Language detection and translation.
* Intent classification.
* Conversation context retrieval.
* FAQ retrieval and knowledge grounding.
* LLM-based response generation (with a provider that can be configured, e.g., OpenAI compatible endpoints via OpenRouter).
* Confidence checks and escalation tracking.
* Logging and persistence of conversation data (when MongoDB is available).

### 4.3 Data Layer (MongoDB)
MongoDB stores:
* **FAQs**: policy grounded Q/A items with categories and keywords.
* **Notices**: announcements for students.
* **Conversation Logs**: user sessions, intents, messages, and escalations.
* **Unresolved Queries**: low-confidence queries requiring staff review.
* **Feedback**: user ratings for bot answers.

## 5. NLP Pipeline and Response Grounding
The NLP pipeline is designed to handle student language variability and ensure that answers align with institutional policy.

### 5.1 Language Detection
When a student sends a message, the system detects the language using an automatic detector. If the user selected a preferred language, the pipeline can use that; otherwise it relies on detection.

### 5.2 Translation to English
The LLM provider and retrieval logic are primarily built around English policy representations. Therefore, messages are translated to English before intent classification and retrieval. This reduces complexity and improves matching quality.

### 5.3 Intent Classification
The intent classifier assigns the message to a policy domain (fees, exams, scholarships, timetable, admissions, admin, or general). The classifier uses keyword-based logic and can be improved over time.

### 5.4 Context Retrieval
The chatbot maintains an in-memory conversation context per session. The last N messages are passed into the response generator, allowing the assistant to keep track of what was already discussed (e.g., the student’s hostel choice after discussing hostel allotment).

### 5.5 FAQ Retrieval (Knowledge Base Grounding)
The system performs FAQ retrieval using:
* a domain filter (category = predicted intent),
* and a search approach that can use text-search if available or fallback matching if search indexing is not reliable.

The goal is to retrieve relevant policy text that the bot must respect. This prevents the assistant from inventing details and keeps answers consistent with the knowledge base.

### 5.6 Response Generation by LLM
After retrieving relevant FAQ entries, the backend constructs a system prompt describing the assistant persona and response constraints. The prompt instructs the LLM to:
* answer in plain text (or structured Markdown compatible with frontend rendering),
* rephrase retrieved policy information in its own words,
* remain accurate and avoid unnecessary repetition,
* and escalate if information is uncertain.

The LLM provider is configured server-side. The project supports OpenAI-compatible generation and can be routed to OpenRouter via configurable base URL and model name.

### 5.7 Confidence Check and Escalation
If the system fails to find sufficient knowledge or the confidence is below a threshold, the query is saved into the **Unresolved Queries** collection. The admin can later resolve it. The student receives a supportive message indicating that the query is being forwarded for human review.

## 6. LLM Provider Configuration (OpenRouter and Gemini Options)
The project uses an OpenAI SDK-based client that can point to an OpenRouter endpoint by setting:
* `OPENAI_API_KEY` as the provider key,
* `OPENAI_BASE_URL=https://openrouter.ai/api/v1`,
* `OPENAI_MODEL` to the desired model (e.g., `openai/gpt-4o-mini`).

This approach lets the same application code work with different model providers without rewriting the entire pipeline. Additionally, Gemini support can be enabled with a separate provider flag and the Gemini SDK.

### 6.1 Why provider flexibility matters
Provider flexibility is important because:
* different models have different strengths (speed, reasoning quality),
* availability and pricing change over time,
* and the system can fall back to another provider when needed.

## 7. Admin Workflow for Policy Maintenance
### 7.1 FAQ Manager
Admins can create, update, categorize, and manage keywords for FAQs. Keywords improve retrieval recall by mapping different student phrasing to the same policy answer.

### 7.2 Unresolved Queries
When confidence is low, unresolved queries are stored with:
* detected language,
* intent category,
* query and original phrasing,
* status (`pending`, `in_review`, `resolved`),
* admin resolution text and timestamp.

Admins view pending queries, type a resolution (policy answer), and mark the query as resolved. This ensures the chatbot improves over time.

### 7.3 Feedback Loop
Students can rate answers. Feedback can be used later for model or retrieval tuning, such as improving keyword lists or adjusting fallback logic.

## 8. Data Ingestion: Using Policy PDFs and Q/A Sets
Instead of relying on expensive fine-tuning, the project uses policy grounding through FAQ ingestion. Students’ required policies can be provided as Q/A datasets or contact lists from PDFs. The project can include:
* scholarships phases and eligibility,
* hostel allotment criteria and contacts,
* admission steps and documents checklist,
* EDU Revolution (co-curricular and attendance-related policies),
* emergency and important contacts.

This method supports rapid updates: when policy changes, admins upload the updated Q/A content and re-import FAQs.

## 9. UI/UX Improvements for Better Student Experience
### 9.1 Dark Theme and Modern Styling
The user interface provides a dark theme with improved spacing, rounded elements, readable typography, and subtle animations. The goal is to make the chatbot pleasant for long reading sessions, especially for step-by-step policy instructions.

### 9.2 Structured Markdown Response Rendering
In practice, LLM responses may include lists, bold headings, and line breaks. Rendering all content as a single paragraph produces “robotic-looking” output and hard-to-follow instructions. To address this, the frontend renders bot messages using Markdown with GFM support.

This ensures that structured answers appear as:
* bullet points for phone lists,
* headings or bold labels for offices,
* separate lines for steps,
* and clickable links where provided.

### 9.3 Intent Tags and Escalation Labels
The UI shows intent tags (fees, exams, scholarships, etc.) and escalation indicators. This builds trust because students can visually see which topic the assistant identified.

## 10. Implementation Highlights (Key Components)
This section summarizes the most important modules and their responsibilities:

### 10.1 `chatController`
Handles incoming messages, sanitizes input, determines session ID, detects language, translates input, classifies intent, retrieves conversation history, and returns the generated response. It also saves conversation logs and escalation events.

### 10.2 `responseGenerator`
Builds prompts for the LLM, retrieves policy FAQs, applies fallback logic, and decides when to escalate.

### 10.3 `contextManager`
Maintains session memory in-memory and provides recent message context for coherence.

### 10.4 `adminController` and Admin Routes
Expose endpoints for:
* dashboard stats,
* logs,
* unresolved queries,
* resolving queries,
* feedback browsing.

### 10.5 Frontend Components
* `ChatPage`: student chat UI.
* `AdminDashboard`: admin UI with sidebar navigation and pages for FAQ and unresolved queries.

## 11. Testing and Evaluation Strategy
To validate the chatbot, the following evaluation methods are recommended:

### 11.1 Functional Tests
1. Ask policy questions in multiple languages and confirm correct language output.
2. Verify retrieval: the answer should reflect the corresponding FAQ entry or policy text.
3. Verify escalation: low-confidence topics should appear in unresolved queries.
4. Verify admin resolution: after marking resolved, the bot should answer correctly for similar questions.

### 11.2 Readability Tests
1. Confirm that lists render correctly with Markdown.
2. Ensure that phone numbers, office names, and steps are easy to skim.

### 11.3 Regression Tests After Policy Updates
After updating FAQs, test a representative set of questions to ensure that changes do not break matching or category classification.

## 12. Challenges and Mitigation
### Challenge 1: Retrieval mismatch due to wording variation
Students may ask with different phrasing. The project mitigates this using:
* keyword lists,
* category filtering,
* and a fallback matching scorer when text-index search is unreliable.

### Challenge 2: Ensuring policy correctness
Even with an LLM, correctness is critical. The project mitigates this by:
* prompting the LLM to rephrase retrieved content,
* escalating uncertain answers,
* and providing admin workflows for correction.

### Challenge 3: Data persistence during development
If MongoDB is not running, the system may fall back to in-memory behavior. The solution is to connect MongoDB (local or Atlas) for persistence.

## 13. Future Improvements
The project can be further improved by:
1. **Vector-based Retrieval (RAG)**: Use embeddings to retrieve semantically similar policy chunks, not only keyword matches.
2. **Richer Intent Classification**: Train an intent model or use LLM-based classification with fewer costs.
3. **Richer Admin Tools**: Provide an “approve suggested answer” workflow to reduce staff time.
4. **Automated FAQ Suggestion**: Generate draft answers from resolved queries and present them to admins.
5. **Role-based Student Support**: Customize responses based on student program, year, and eligibility.

## 14. Conclusion
This chapter described the end-to-end design of a policy-grounded multilingual campus chatbot. By combining language detection and translation, intent-aware FAQ retrieval, LLM-based response generation, and an admin workflow for unresolved queries, the system provides accurate and accessible student support. Additionally, UI improvements such as dark theming and Markdown rendering enhance readability and reduce confusion during complex policy inquiries. The approach demonstrates how modern AI assistance can be made reliable and maintainable for institutional use without requiring model fine-tuning.

