const { franc } = require('franc');

const LANGUAGE_MAP = {
  eng: 'en',
  hin: 'hi',
  ben: 'bn',
  tam: 'ta',
  tel: 'te',
  mar: 'mr',
  guj: 'gu',
  kan: 'kn',
  mal: 'ml',
  pan: 'pa',
  urd: 'ur',
  ara: 'ar',
  fra: 'fr',
  deu: 'de',
  spa: 'es',
  zho: 'zh',
  jpn: 'ja',
};

const SCRIPT_PATTERNS = [
  { pattern: /[\u0900-\u097F]/, lang: 'hi' },
  { pattern: /[\u0980-\u09FF]/, lang: 'bn' },
  { pattern: /[\u0B80-\u0BFF]/, lang: 'ta' },
  { pattern: /[\u0C00-\u0C7F]/, lang: 'te' },
  { pattern: /[\u0A80-\u0AFF]/, lang: 'gu' },
  { pattern: /[\u0C80-\u0CFF]/, lang: 'kn' },
  { pattern: /[\u0D00-\u0D7F]/, lang: 'ml' },
  { pattern: /[\u0A00-\u0A7F]/, lang: 'pa' },
  { pattern: /[\u0600-\u06FF]/, lang: 'ur' },
  { pattern: /[\u4E00-\u9FFF]/, lang: 'zh' },
  { pattern: /[\u3040-\u309F\u30A0-\u30FF]/, lang: 'ja' },
];

// Hinglish: Hindi words written in Roman/Latin script
// These are high-frequency Hindi words that appear in Roman transliteration
const HINGLISH_MARKERS = [
  'kya', 'kab', 'kaise', 'kahan', 'kitna', 'kitne', 'kaun', 'kyun', 'kyunki',
  'mujhe', 'mera', 'meri', 'mere', 'hamara', 'hamari', 'hamare',
  'aapka', 'aapki', 'aapke', 'tumhara', 'tumhari',
  'chahiye', 'chahte', 'chahta', 'chahti',
  'milega', 'milegi', 'milenge', 'milta', 'milti',
  'karna', 'karte', 'karta', 'karti', 'karni', 'karke',
  'hoga', 'hogi', 'honge', 'hota', 'hoti', 'hote',
  'hai', 'hain', 'tha', 'thi', 'the',
  'nahi', 'nahin', 'nhi',
  'bata', 'batao', 'bataye', 'batana',
  'padhai', 'padhna', 'padhte',
  'college', 'school', 'university',
  'bharna', 'bharni', 'bharo',
  'jama', 'jama karna', 'jama karo',
  'pata', 'pata hai', 'pata nahi',
  'please', 'plz', 'pls',
  'bhai', 'yaar', 'dost',
  'abhi', 'baad', 'pehle',
  'wala', 'wali', 'wale',
  'liye', 'liye chahiye',
  'iska', 'iski', 'iske', 'uska', 'uski', 'uske',
  'sab', 'sabka', 'sabki',
  'aur', 'lekin', 'par', 'toh', 'to',
  'sirf', 'bas', 'hi',
];

const HINGLISH_SCORE_THRESHOLD = 2;

const detectHinglish = (text) => {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let score = 0;

  for (const marker of HINGLISH_MARKERS) {
    if (lower.includes(marker)) score++;
    if (score >= HINGLISH_SCORE_THRESHOLD) return true;
  }

  // Also check word-level: if >25% of words are Hindi markers
  const markerSet = new Set(HINGLISH_MARKERS);
  const hindiWordCount = words.filter((w) => markerSet.has(w)).length;
  if (words.length >= 3 && hindiWordCount / words.length >= 0.25) return true;

  return false;
};

const detectLanguage = (text) => {
  if (!text || text.trim().length === 0) return 'en';

  // Script-based detection first (most reliable)
  for (const { pattern, lang } of SCRIPT_PATTERNS) {
    if (pattern.test(text)) return lang;
  }

  // Hinglish detection (Roman-script Hindi)
  if (detectHinglish(text)) return 'hinglish';

  if (text.trim().length < 10) return 'en';

  const francCode = franc(text, { minLength: 3 });
  if (francCode === 'und') return 'en';

  return LANGUAGE_MAP[francCode] || 'en';
};

const isEnglish = (langCode) => langCode === 'en';
const isHinglish = (langCode) => langCode === 'hinglish';

module.exports = { detectLanguage, isEnglish, isHinglish };
