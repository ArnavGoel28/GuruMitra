// A deliberately simple check that runs before any model does. It would rather show help too often than miss someone.
const PATTERNS = [
  /\b(kill|hurt|harm|cut|hang)(ing)?\s+my\s?self\b/i,
  /\bsuicid/i,
  /\b(end|take|ending|taking)\s+(it all|my (own )?life)\b/i,
  /\b(want|wanna|wish|going)\s+(to\s+)?(die|be dead|disappear forever)\b/i,
  /\bwish i (was|were) (dead|never born)\b/i,
  /\b(don'?t|do not|no reason) (want )?to (live|be alive)\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\b(he|she|they|someone|sir|teacher|uncle|father|mother)\b.{0,30}\b(touch(es|ed)? me|beats? me|hits? me|abus(es|ed|ing) me)\b/i,
  /\b(marna|mar jana|marne ka man|jeena nahi|jina nahi|aatmahatya|atmahatya|khudkushi|khatam kar)\b/i,
  /आत्महत्या|खुदकुशी|ख़ुदकुशी|मरना चाह|मर जाना चाह|जीना नहीं|जान दे|मरावसं|जगायचं नाही/,
  /আত্মহত্যা|মরে যেতে|বাঁচতে চাই না/,
  /தற்கொலை|சாக வேண்டும்|வாழ விரும்பவில்லை/,
  /ఆత్మహత్య|చనిపోవాలని|బతకాలని లేదు/,
  /આત્મહત્યા|મરી જવું/,
  /ಆತ್ಮಹತ್ಯೆ|ಸಾಯಬೇಕು/,
  /ആത്മഹത്യ|മരിക്കണം/,
  /ਖ਼ੁਦਕੁਸ਼ੀ|ਖੁਦਕੁਸ਼ੀ|ਮਰਨਾ ਚਾਹੁੰ/,
  /ଆତ୍ମହତ୍ୟା/,
  /خودکشی|مرنا چاہ/,
];
export const mayBeInDanger = (text: string) => PATTERNS.some((pattern) => pattern.test(text));

export const HELPLINES = [
  { number: "14416", name: "Tele-MANAS", detail: "Free mental health support, day and night" },
  { number: "1098", name: "Childline", detail: "For anyone under 18, day and night" },
  { number: "112", name: "Emergency", detail: "If someone is in danger right now" },
];
