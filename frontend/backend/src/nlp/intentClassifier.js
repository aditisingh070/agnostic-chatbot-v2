const INTENT_PATTERNS = {
  fees: {
    keywords: [
      // English
      'fee', 'fees', 'payment', 'pay', 'tuition', 'due', 'deadline', 'challan',
      'fine', 'late fee', 'semester fee', 'hostel fee', 'library fee', 'exam fee',
      // Hindi (Devanagari)
      '\u0936\u0941\u0932\u094d\u0915', '\u092b\u0940\u0938', '\u092d\u0941\u0917\u0924\u093e\u0928',
      '\u091c\u0941\u0930\u094d\u092e\u093e\u0928\u093e',
      // Hinglish (Roman Hindi)
      'fees kab', 'fees kaise', 'fees bharna', 'fees jama', 'fees pay',
      'fee kab', 'fee kaise', 'fee bharna', 'fee jama',
      'paisa', 'paise', 'amount', 'kitna paisa', 'kitni fees',
      'last date fees', 'fees deadline', 'fees ka', 'fees ki',
      'challan kaise', 'challan bharna', 'fine dena', 'late fees',
    ],
    weight: 1.0,
  },
  exams: {
    keywords: [
      // English
      'exam', 'examination', 'test', 'schedule', 'date sheet', 'result', 'marks',
      'grade', 'paper', 'hall ticket', 'admit card', 'semester exam', 'practical',
      'internal', 'external', 'backlog', 'reappear', 'supplementary',
      // Hindi (Devanagari)
      '\u092a\u0930\u0940\u0915\u094d\u0937\u093e', '\u092a\u0930\u093f\u0923\u093e\u092e',
      '\u0905\u0902\u0915', '\u0917\u094d\u0930\u0947\u0921',
      // Hinglish
      'exam kab', 'exam kaise', 'exam ka schedule', 'exam date',
      'pariksha', 'pariksha kab', 'result kab', 'result kaise',
      'marks kaise', 'marks milenge', 'grade kaise',
      'hall ticket kaise', 'admit card kaise', 'admit card milega',
      'paper kab', 'paper kaise', 'exam form', 'exam fees',
      'backlog kaise', 'fail ho gaya', 'pass hoga',
      'date sheet kab', 'timetable exam',
    ],
    weight: 1.0,
  },
  scholarships: {
    keywords: [
      // English
      'scholarship', 'stipend', 'financial aid', 'bursary', 'merit', 'need based',
      'fellowship', 'grant', 'waiver', 'concession', 'sc', 'st', 'obc', 'minority',
      // Hindi (Devanagari)
      '\u091b\u093e\u0924\u094d\u0930\u0935\u0943\u0924\u094d\u0924\u093f',
      '\u0935\u091c\u0940\u092b\u093e', '\u0906\u0930\u094d\u0925\u093f\u0915 \u0938\u0939\u093e\u092f\u0924\u093e',
      // Hinglish
      'scholarship kaise', 'scholarship milegi', 'scholarship milega',
      'scholarship ke liye', 'scholarship apply', 'scholarship form',
      'chhatravritti', 'wazifa', 'free education', 'fees maafi',
      'fees concession', 'fees waiver', 'fees kam',
      'sc st scholarship', 'obc scholarship', 'minority scholarship',
      'nsp', 'national scholarship', 'state scholarship',
      'merit scholarship', 'paise milenge', 'stipend milega',
    ],
    weight: 1.0,
  },
  timetable: {
    keywords: [
      // English
      'timetable', 'time table', 'schedule', 'class', 'lecture', 'slot', 'timing',
      'room', 'lab', 'practical schedule', 'change', 'reschedule', 'holiday',
      // Hindi (Devanagari)
      '\u0938\u092e\u092f \u0938\u093e\u0930\u0923\u0940', '\u0915\u0915\u094d\u0937\u093e',
      '\u0935\u094d\u092f\u093e\u0916\u094d\u092f\u093e\u0928',
      // Hinglish
      'timetable kahan', 'timetable kab', 'timetable kaise',
      'class kab', 'class kahan', 'class timing', 'class schedule',
      'lecture kab', 'lecture kahan', 'lecture timing',
      'samay sarni', 'kaksha', 'vyakhyan',
      'lab kab', 'practical kab', 'holiday kab',
      'chutti kab', 'band rahega', 'college band',
      'class change', 'class cancel', 'class nahi hogi',
    ],
    weight: 1.0,
  },
  admissions: {
    keywords: [
      // English
      'admission', 'apply', 'application', 'enrollment', 'registration', 'form',
      'eligibility', 'cutoff', 'merit list', 'document', 'certificate', 'transfer',
      // Hindi (Devanagari)
      '\u092a\u094d\u0930\u0935\u0947\u0936', '\u0906\u0935\u0947\u0926\u0928',
      '\u092a\u0902\u091c\u0940\u0915\u0930\u0923',
      // Hinglish
      'admission kaise', 'admission milega', 'admission ke liye',
      'apply kaise', 'apply karna', 'form kaise', 'form bharna',
      'pravesh', 'avedan', 'registration kaise',
      'documents chahiye', 'kya chahiye admission', 'eligibility kya',
      'cutoff kya', 'merit list kab', 'seat milegi',
      'college mein kaise', 'college join karna',
    ],
    weight: 1.0,
  },
  admin: {
    keywords: [
      // English
      'certificate', 'bonafide', 'noc', 'no objection', 'migration', 'transcript',
      'marksheet', 'degree', 'provisional', 'character certificate', 'id card',
      'library card', 'hostel', 'complaint', 'grievance',
      // Hindi (Devanagari)
      '\u092a\u094d\u0930\u092e\u093e\u0923 \u092a\u0924\u094d\u0930',
      '\u092c\u094b\u0928\u093e\u092b\u093e\u0907\u0921', '\u0936\u093f\u0915\u093e\u092f\u0924',
      // Hinglish
      'certificate kaise', 'certificate milega', 'certificate chahiye',
      'bonafide kaise', 'bonafide milega', 'bonafide chahiye',
      'noc kaise', 'noc milega', 'noc chahiye',
      'marksheet chahiye', 'marksheet kaise', 'degree kaise',
      'id card kaise', 'id card khoya', 'id card banwana',
      'hostel kaise', 'hostel milega', 'hostel room',
      'complaint kaise', 'shikayat kaise', 'problem hai',
      'migration certificate', 'transfer certificate',
      'library card kaise', 'library card chahiye',
    ],
    weight: 1.0,
  },
};

const classifyIntent = (text) => {
  if (!text) return { intent: 'unknown', confidence: 0 };

  const lowerText = text.toLowerCase();
  const scores = {};

  for (const [intent, config] of Object.entries(INTENT_PATTERNS)) {
    let score = 0;
    for (const keyword of config.keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score += config.weight;
      }
    }
    scores[intent] = score;
  }

  const maxScore = Math.max(...Object.values(scores));

  if (maxScore === 0) {
    return { intent: 'unknown', confidence: 0 };
  }

  const topIntent = Object.keys(scores).find((k) => scores[k] === maxScore);
  const confidence = Math.min(maxScore / 3, 1.0);

  return { intent: topIntent, confidence };
};

module.exports = { classifyIntent };
