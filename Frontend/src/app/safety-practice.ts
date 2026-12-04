export const actionPlans = {
  general: {
    label: 'I’m not sure yet',
    steps: [
      'Pause before opening links or sharing personal information.',
      'Verify the request through a contact or official website you find independently.',
      'If it is safe and you want to report it, keep the original message and sender details.',
    ],
  },
  job: {
    label: 'Fake job offer',
    steps: [
      'Pause before opening the link, sending an ID photo, or paying a fee.',
      'Look up the employer independently and verify the vacancy with an official contact.',
      'If it is safe and you want to report it, keep the original message and sender details.',
    ],
  },
  impersonation: {
    label: 'Impersonation',
    steps: [
      'Contact the person through an account or number you already know.',
      'If it is safe, keep the profile link and screenshots of the contact.',
      'Use the platform’s impersonation reporting option.',
    ],
  },
  blackmail: {
    label: 'Online blackmail',
    steps: [
      'Reach out to someone you trust for support.',
      'If it is safe, preserve the threats, dates, and profile details.',
      'Use the platform’s reporting tools and review your official reporting options.',
    ],
  },
  account: {
    label: 'Account compromised',
    steps: [
      'Open the platform’s official account recovery page from a device you trust.',
      'Once you recover access, change the password and review active sessions.',
      'Enable two-step verification and review the account’s recovery details.',
    ],
  },
} as const;

export type ActionPlanKind = keyof typeof actionPlans;

export const sinhalaJobActionPlan = {
  label: 'ව්‍යාජ රැකියා දැන්වීම',
  steps: [
    'සබැඳිය විවෘත කිරීම, හැඳුනුම්පතේ ඡායාරූපයක් යැවීම හෝ ගාස්තුවක් ගෙවීම නවත්වන්න.',
    'ආයතනය ගැන ඔබම සොයා බලා, එහි නිල සම්බන්ධතා මාර්ගයකින් රැකියා පුරප්පාඩුව තහවුරු කරගන්න.',
    'වාර්තා කිරීමට අවශ්‍ය නම් සහ එය ආරක්ෂිත නම්, මුල් පණිවිඩය සහ එය එවූ පුද්ගලයාගේ විස්තර තබාගන්න.',
  ],
} as const;
export type ReportingCountry = 'LK' | 'PK';

export const reportingCategories: Record<ReportingCountry, string> = {
  LK: 'cyber incident reporting',
  PK: 'cybercrime reporting',
};

export const redFlagPhrases = [
  {
    id: 'job',
    text: 'ගෙදර ඉඳන් කරන්න පුළුවන් job එකක් තියෙනවා.',
    isWarning: false,
    feedback: 'ගෙදර ඉඳන් වැඩ කරන්න පුළුවන් කියන එක විතරක් scam එකක ලකුණක් නෙවෙයි.',
  },
  {
    id: 'urgency',
    text: 'තැන් දෙකයි ඉතිරි. අදම apply කරන්න.',
    isWarning: true,
    feedback: 'ඉක්මන් කරන්න බල කළාම, විස්තර තහවුරු කරගන්න තියෙන කාලය අඩු වෙනවා.',
  },
  {
    id: 'id-request',
    text: 'හැඳුනුම්පතේ photo එක එවන්න.',
    isWarning: true,
    feedback: 'ආයතනය තහවුරු කරගන්න කලින් හැඳුනුම්පතේ photo එකක් බෙදාගන්න එපා.',
  },
  {
    id: 'link',
    text: 'මේ link එකෙන් apply කරන්න.',
    isWarning: true,
    feedback: 'නොදන්නා sender කෙනෙක් එවපු link එක ඔබන්න කලින් ආයතනය වෙනම හොයා බලන්න.',
  },
] as const;

type PhraseId = (typeof redFlagPhrases)[number]['id'];
type PhraseCopy = { text: string; feedback: string };

export const redFlagTranslations: Record<'en' | 'ta' | 'ur', Record<PhraseId, PhraseCopy>> = {
  en: {
    job: { text: 'There is a work-from-home job available.', feedback: 'A work-from-home offer alone is not a warning sign.' },
    urgency: { text: 'Only two spots left. Apply today.', feedback: 'Pressure to act fast gives you less time to verify the offer.' },
    'id-request': { text: 'Send a photo of your ID.', feedback: 'Verify the employer before sharing a photo of your ID.' },
    link: { text: 'Apply using this link.', feedback: 'Look up the employer independently before opening a link from an unknown sender.' },
  },
  ta: {
    job: { text: 'வீட்டிலிருந்து செய்யக்கூடிய வேலை ஒன்று உள்ளது.', feedback: 'வீட்டிலிருந்து வேலை செய்யலாம் என்பது மட்டுமே மோசடியின் அறிகுறி அல்ல.' },
    urgency: { text: 'இரண்டு இடங்கள்தான் உள்ளன. இன்றே விண்ணப்பியுங்கள்.', feedback: 'அவசரப்படுத்தினால் வேலை வாய்ப்பைச் சரிபார்க்க உங்களுக்குக் குறைந்த நேரமே கிடைக்கும்.' },
    'id-request': { text: 'உங்கள் அடையாள அட்டையின் படத்தை அனுப்புங்கள்.', feedback: 'அடையாள அட்டையின் படத்தைப் பகிரும் முன் வேலை வழங்குபவரைச் சரிபாருங்கள்.' },
    link: { text: 'இந்த இணைப்பைப் பயன்படுத்தி விண்ணப்பியுங்கள்.', feedback: 'தெரியாத ஒருவர் அனுப்பிய இணைப்பைத் திறக்கும் முன் அந்த நிறுவனத்தை நீங்களே தேடிச் சரிபாருங்கள்.' },
  },
  ur: {
    job: { text: 'گھر سے کام کرنے کی ایک نوکری دستیاب ہے۔', feedback: 'گھر سے کام کرنے کی پیشکش بذاتِ خود دھوکے کی علامت نہیں ہے۔' },
    urgency: { text: 'صرف دو جگہیں باقی ہیں۔ آج ہی درخواست دیں۔', feedback: 'جلدی کرنے کے دباؤ سے پیشکش کی تصدیق کے لیے کم وقت ملتا ہے۔' },
    'id-request': { text: 'اپنے شناختی کارڈ کی تصویر بھیجیں۔', feedback: 'شناختی کارڈ کی تصویر شیئر کرنے سے پہلے آجر کی تصدیق کریں۔' },
    link: { text: 'اس لنک کے ذریعے درخواست دیں۔', feedback: 'کسی نامعلوم شخص کا بھیجا ہوا لنک کھولنے سے پہلے کمپنی کے بارے میں خود معلومات تلاش کریں۔' },
  },
};
