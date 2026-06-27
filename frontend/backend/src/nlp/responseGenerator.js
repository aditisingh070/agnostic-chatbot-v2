const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

let openaiClient = null;
let geminiClient = null;

const getOpenAIClient = () => {
  if (
    !openaiClient &&
    process.env.OPENAI_API_KEY &&
    process.env.OPENAI_API_KEY !== 'your_openai_api_key_here'
  ) {
    const baseURL = process.env.OPENAI_BASE_URL;
    const isOpenRouter =
      typeof baseURL === 'string' && baseURL.toLowerCase().includes('openrouter.ai');

    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      ...(baseURL ? { baseURL } : {}),
      ...(isOpenRouter
        ? {
            defaultHeaders: {
              // OpenRouter recommends sending these for attribution/analytics.
              // Safe to omit if you want.
              'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost',
              'X-Title': process.env.OPENROUTER_APP_NAME || 'Campus Chatbot',
            },
          }
        : {}),
    });
  }
  return openaiClient;
};

const getGeminiClient = () => {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return geminiClient;
};

const CAPSTONE_FAQS = require('../utils/capstoneFaqs');

const BUILTIN_FAQS = [
  {
    keywords: ['fee', 'fees', 'payment', 'pay', 'due', 'deadline', 'challan', 'semester fee', 'tuition'],
    answer: 'The last date to pay semester fees is typically 30 days after the start of each semester. Late payment incurs a fine of Rs. 50 per day. Please check the official notice board for exact dates.',
    category: 'fees',
  },
  {
    keywords: ['fee concession', 'waiver', 'concession', 'sc', 'st', 'obc', 'income certificate', 'financial aid'],
    answer: 'Fee concessions are available for SC/ST/OBC students and economically weaker sections. Visit the Student Welfare Office with your income certificate, caste certificate, and previous marksheet to apply.',
    category: 'fees',
  },
  {
    keywords: ['exam', 'examination', 'test', 'schedule', 'date sheet', 'semester exam'],
    answer: 'Semester examinations are held twice a year — in November/December for odd semesters and April/May for even semesters. The exact date sheet is released 30 days before exams on the official portal.',
    category: 'exams',
  },
  {
    keywords: ['hall ticket', 'admit card', 'hall pass', 'exam card'],
    answer: 'Hall tickets are issued online through the student portal 10 days before examinations. Log in with your enrollment number and download your admit card. Ensure all dues are cleared before downloading.',
    category: 'exams',
  },
  {
    keywords: ['result', 'marks', 'grade', 'marksheet', 'score'],
    answer: 'Exam results are published on the official student portal within 30 days of the last exam. You can also check results at the Examination Cell. For re-evaluation, apply within 15 days of result declaration.',
    category: 'exams',
  },
  {
    keywords: ['scholarship', 'stipend', 'merit', 'fellowship', 'grant', 'bursary'],
    answer: 'Available scholarships include: (1) Merit Scholarship for top 10% students, (2) National Scholarship Portal (NSP) for SC/ST/OBC/Minority students, (3) State Government scholarships, (4) Institution merit-cum-means scholarship. Visit the Student Welfare Office for details.',
    category: 'scholarships',
  },
  {
    keywords: ['apply scholarship', 'scholarship application', 'nsp', 'scholarship form'],
    answer: 'To apply for scholarships: 1) Register on the National Scholarship Portal (scholarships.gov.in), 2) Fill the application form, 3) Upload required documents (income certificate, marksheet, bank passbook, Aadhaar), 4) Submit before the deadline.',
    category: 'scholarships',
  },
  {
    keywords: ['timetable', 'time table', 'class schedule', 'lecture', 'timing', 'slot'],
    answer: 'The class timetable is posted on the department notice board at the start of each semester. It is also available on the student portal under "Academic Schedule". Contact your class coordinator for any timetable changes.',
    category: 'timetable',
  },
  {
    keywords: ['holiday', 'vacation', 'break', 'leave'],
    answer: 'The academic calendar including holidays and vacations is published at the start of each academic year. Check the official website or notice board for the complete holiday list.',
    category: 'timetable',
  },
  {
    keywords: ['bonafide', 'bona fide', 'bonafide certificate'],
    answer: 'To get a bonafide certificate: 1) Submit a written application to the Administrative Office, 2) Attach your ID card copy, 3) Specify the purpose (bank loan, passport, etc.), 4) Collect within 3 working days. No fee is charged for the first copy.',
    category: 'admin',
  },
  {
    keywords: ['migration certificate', 'migration', 'transfer certificate'],
    answer: 'For migration certificate: 1) Clear all dues, 2) Submit application to the Examination Cell, 3) Attach original marksheets and ID proof, 4) Pay the prescribed fee, 5) Collect within 7 working days after verification.',
    category: 'admin',
  },
  {
    keywords: ['id card', 'identity card', 'student id', 'college id'],
    answer: 'Student ID cards are issued at the time of admission. For a duplicate ID card, submit an application to the Administrative Office with a lost/stolen report and pay the duplicate card fee of Rs. 100.',
    category: 'admin',
  },
  {
    keywords: ['admission', 'apply', 'application', 'enrollment', 'registration', 'eligibility', 'cutoff'],
    answer: 'Admission requirements vary by program. Generally: 1) Complete 10+2 with required subjects, 2) Qualify entrance exam if applicable, 3) Submit application form with documents (marksheets, transfer certificate, character certificate, photos, Aadhaar), 4) Pay admission fee within the stipulated time.',
    category: 'admissions',
  },
  {
    keywords: ['hostel', 'accommodation', 'dormitory', 'room'],
    answer: 'Hostel accommodation is available on a first-come-first-served basis. Apply through the Hostel Office at the start of each academic year. Hostel fee includes room, mess, and basic amenities. Contact the Hostel Warden for availability.',
    category: 'general',
  },
  {
    keywords: ['library', 'book', 'borrow', 'library card'],
    answer: 'The central library is open Monday to Saturday, 8 AM to 8 PM. Students can borrow up to 3 books for 14 days. Library cards are issued at the time of admission. Fine for late return is Rs. 2 per day per book.',
    category: 'general',
  },
  {
    keywords: ['complaint', 'grievance', 'problem', 'issue', 'report'],
    answer: 'For complaints and grievances: 1) Submit a written complaint to the Student Grievance Cell, 2) You can also email grievance@campus.edu, 3) Online grievance portal is available on the student portal, 4) Complaints are addressed within 7 working days.',
    category: 'admin',
  },
];

const ALL_BUILTIN_FAQS = [
  ...BUILTIN_FAQS,
  ...CAPSTONE_FAQS.map((f) => ({
    keywords: Array.isArray(f.keywords) && f.keywords.length > 0 ? f.keywords : [f.question],
    answer: f.answer,
    category: f.category || 'general',
    question: f.question,
  })),
];

const searchBuiltinFAQs = (query, intent) => {
  const lowerQuery = query.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const faq of ALL_BUILTIN_FAQS) {
    let score = 0;

    if (intent && intent !== 'unknown' && faq.category === intent) {
      score += 2;
    }

    for (const keyword of faq.keywords) {
      if (lowerQuery.includes(keyword.toLowerCase())) {
        score += 3;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  return bestScore >= 2 ? bestMatch : null;
};

const searchFAQsFromDB = async (query, intent) => {
  try {
    const FAQ = require('../models/FAQ');
    const searchQuery = { isActive: true };

    if (intent && intent !== 'unknown') {
      searchQuery.category = intent;
    }

    let faqs = [];

    try {
      faqs = await FAQ.find(
        { ...searchQuery, $text: { $search: query } },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(3);
    } catch {
      // If text search isn't available (e.g., index missing), fall back to
      // lightweight keyword/question matching so we still retrieve relevant FAQs.
      const candidates = await FAQ.find(searchQuery)
        .select('question answer category keywords viewCount')
        .limit(200);

      const q = (query || '').toLowerCase();
      const tokens = Array.from(
        new Set(
          q
            .split(/[^a-z0-9]+/i)
            .map((t) => t.trim())
            .filter((t) => t.length >= 3)
        )
      );

      const scored = candidates
        .map((f) => {
          let score = 0;
          const fq = (f.question || '').toLowerCase();
          const fa = (f.answer || '').toLowerCase();
          if (fq && q && fq.includes(q)) score += 10;

          for (const t of tokens) {
            if (fq.includes(t)) score += 3;
            if (fa.includes(t)) score += 1;
          }

          if (Array.isArray(f.keywords)) {
            for (const kw of f.keywords) {
              const k = String(kw || '').toLowerCase();
              if (!k) continue;
              if (q.includes(k)) score += 5;
              else if (tokens.some((t) => k.includes(t) || t.includes(k))) score += 2;
            }
          }

          // Small bias toward previously viewed FAQs
          if (f.viewCount) score += Math.min(2, f.viewCount / 50);

          return { f, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((x) => x.f);

      faqs = scored;
    }

    if (faqs.length > 0) {
      await FAQ.updateMany(
        { _id: { $in: faqs.map((f) => f._id) } },
        { $inc: { viewCount: 1 } }
      ).catch(() => {});
    }

    return faqs;
  } catch {
    return [];
  }
};

const buildSystemPrompt = (contextFAQs) => {
  let prompt = `You are a friendly campus assistant—like a helpful senior student or approachable staff member. You help with fees, exams, scholarships, timetables, admissions, and admin stuff.

Style: Talk naturally and warmly. Use casual but respectful language. Vary your openings (e.g. "Sure!", "Good question.", "Here's the deal—"). Keep answers helpful and accurate but not stiff or like a form letter. If you use the info below, say it in your own words; don't copy-paste. Respond in plain text only (no markdown, no bullets unless a short list really helps). If something is outside your knowledge, say so simply and point them to the right office.`;

  if (contextFAQs.length > 0) {
    prompt += '\n\nUse this info to answer when relevant (rephrase in your own words):\n';
    contextFAQs.forEach((faq, i) => {
      const q = faq.question || 'FAQ';
      const a = faq.answer;
      prompt += `\n${i + 1}. ${q}\n→ ${a}\n`;
    });
  }

  return prompt;
};

const generateWithOpenAI = async (userMessage, conversationHistory, systemPrompt) => {
  const client = getOpenAIClient();
  if (!client) return null;

  try {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map((m) => ({
        role: m.role === 'bot' ? 'assistant' : 'user',
        content: m.content,
      })),
      { role: 'user', content: userMessage },
    ];

    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages,
      max_tokens: 500,
      temperature: 0.85,
      frequency_penalty: 0.35,
      presence_penalty: 0.2,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    logger.error(`OpenAI API error: ${error.message}`);
    return null;
  }
};

const generateWithGemini = async (userMessage, conversationHistory, systemPrompt) => {
  const client = getGeminiClient();
  if (!client) return null;

  try {
    const modelId = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const model = client.getGenerativeModel({
      model: modelId,
      generationConfig: {
        temperature: 0.9,
        top_p: 0.9,
        top_k: 40,
        max_output_tokens: 512,
      },
    });

    const historyParts = conversationHistory.map((m) => ({
      role: m.role === 'bot' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        ...historyParts,
      ],
    });

    const result = await chat.sendMessage(userMessage);
    return result.response.text();
  } catch (error) {
    logger.error(`Gemini API error: ${error.message}`);
    return null;
  }
};

const INTENT_FALLBACKS = {
  fees: "Fee deadlines and payment details are usually on the student portal or the notice board—the Accounts Office can give you the exact dates. Want me to help with something else?",
  exams: "Exam dates and results are updated on the student portal and the Examination Cell notice board. I can point you to other stuff if you need.",
  scholarships: "The Student Welfare Office has the latest on scholarships—take your income certificate and marksheets when you go. Need anything else?",
  timetable: "Timetable’s usually on the department notice board and the portal under Academic Schedule. Your class coordinator can help if something’s changed.",
  admissions: "Admissions Office has the full details and can check your documents. You can also check the official website for eligibility and forms.",
  admin: "For things like certificates and admin work, the Administrative Office is open 9 to 5 on weekdays. Drop in or call them for the exact steps.",
  general: "I’m here to help—could you tell me a bit more about what you need?",
  unknown: "I didn’t quite get that—could you rephrase? I can help with fees, exams, scholarships, timetables, and admissions.",
};

const generateResponse = async (userMessage, intent, conversationHistory) => {
  const dbFaqs = await searchFAQsFromDB(userMessage, intent);
  const builtinMatch = searchBuiltinFAQs(userMessage, intent);

  const allFaqs = dbFaqs.length > 0 ? dbFaqs : builtinMatch ? [builtinMatch] : [];

  if (allFaqs.length > 0) {
    const systemPrompt = buildSystemPrompt(allFaqs);
    const provider = process.env.AI_PROVIDER || 'openai';

    let aiResponse = null;
    if (provider === 'gemini') {
      aiResponse = await generateWithGemini(userMessage, conversationHistory, systemPrompt);
    } else {
      aiResponse = await generateWithOpenAI(userMessage, conversationHistory, systemPrompt);
    }
    if (aiResponse) {
      return { response: aiResponse, source: 'ai', confidence: 0.9 };
    }
    const faqAnswer = allFaqs[0].answer;
    const prefixes = ['Here\'s what I found: ', 'Sure—', 'So, '];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    return { response: prefix + faqAnswer, source: 'faq', confidence: 0.8 };
  }

  const systemPrompt = buildSystemPrompt([]);
  const provider = process.env.AI_PROVIDER || 'openai';

  let aiResponse = null;
  if (provider === 'gemini') {
    aiResponse = await generateWithGemini(userMessage, conversationHistory, systemPrompt);
  } else {
    aiResponse = await generateWithOpenAI(userMessage, conversationHistory, systemPrompt);
  }
  if (aiResponse) {
    return { response: aiResponse, source: 'ai', confidence: 0.75 };
  }

  const fallback = INTENT_FALLBACKS[intent] || INTENT_FALLBACKS.unknown;
  return { response: fallback, source: 'fallback', confidence: 0.3 };
};

module.exports = { generateResponse };
