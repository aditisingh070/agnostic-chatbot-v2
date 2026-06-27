const logger = require('../utils/logger');

const GOOGLE_TRANSLATE_URL = 'https://translation.googleapis.com/language/translate/v2';

// Hinglish maps to Hindi for Google Translate
const TRANSLATE_LANG_MAP = {
  hinglish: 'hi',
};

const getTranslateLang = (lang) => TRANSLATE_LANG_MAP[lang] || lang;

const translateText = async (text, targetLang, sourceLang = 'auto') => {
  if (!text || text.trim() === '') return text;

  const mappedTarget = getTranslateLang(targetLang);
  const mappedSource = sourceLang === 'auto' ? 'auto' : getTranslateLang(sourceLang);

  if (mappedTarget === mappedSource) return text;

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;

  if (!apiKey || apiKey === 'your_google_translate_api_key_here') {
    return text;
  }

  try {
    const params = new URLSearchParams({
      q: text,
      target: mappedTarget,
      key: apiKey,
      format: 'text',
    });

    if (mappedSource !== 'auto') {
      params.append('source', mappedSource);
    }

    const response = await fetch(`${GOOGLE_TRANSLATE_URL}?${params.toString()}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status}`);
    }

    const data = await response.json();
    return data.data.translations[0].translatedText;
  } catch (error) {
    logger.error(`Translation failed: ${error.message}`);
    return text;
  }
};

const translateToEnglish = async (text, sourceLang) => {
  if (sourceLang === 'en' || sourceLang === 'hinglish') return text;
  return translateText(text, 'en', sourceLang);
};

const translateFromEnglish = async (text, targetLang) => {
  if (targetLang === 'en') return text;
  if (targetLang === 'hinglish') return convertToHinglish(text);
  return translateText(text, targetLang, 'en');
};

// Converts an English response into a Hinglish-style response
// by mixing common Hindi conversational phrases with English content
const convertToHinglish = (text) => {
  if (!text) return text;

  const hinglishIntros = [
    'Aapki query ke baare mein — ',
    'Yeh information helpful hogi: ',
    'Dekhiye, ',
    'Bilkul! ',
    'Zaroor! ',
  ];

  const hinglishOutros = [
    ' Koi aur help chahiye toh batao!',
    ' Aur kuch poochna ho toh bata dena.',
    ' Hope this helps! Koi doubt ho toh puchho.',
    '',
    '',
  ];

  const intro = hinglishIntros[Math.floor(Math.random() * hinglishIntros.length)];
  const outro = hinglishOutros[Math.floor(Math.random() * hinglishOutros.length)];

  // Replace some common English phrases with Hinglish equivalents
  let hinglishText = text
    .replace(/Please visit/gi, 'Please jaiye')
    .replace(/Please check/gi, 'Please dekho')
    .replace(/Please contact/gi, 'Please contact karo')
    .replace(/Please submit/gi, 'Please submit karo')
    .replace(/You can/gi, 'Aap kar sakte ho')
    .replace(/You need to/gi, 'Aapko')
    .replace(/Make sure/gi, 'Dhyan rakhna')
    .replace(/Note that/gi, 'Yaad rakhna')
    .replace(/within (\d+) working days/gi, '$1 working days mein')
    .replace(/within (\d+) days/gi, '$1 din mein')
    .replace(/at the start of each semester/gi, 'har semester ke shuru mein')
    .replace(/is available/gi, 'available hai')
    .replace(/are available/gi, 'available hain')
    .replace(/is required/gi, 'zaroori hai')
    .replace(/are required/gi, 'zaroori hain')
    .replace(/Contact the/gi, 'Contact karo')
    .replace(/Visit the/gi, 'Jaiye')
    .replace(/Download your/gi, 'Apna download karo');

  return `${intro}${hinglishText}${outro}`;
};

module.exports = { translateText, translateToEnglish, translateFromEnglish };
