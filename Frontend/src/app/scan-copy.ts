export type Language = 'en' | 'si' | 'ta' | 'ur';
export type Risk = 'LOW' | 'MEDIUM' | 'HIGH' | 'UNAVAILABLE';

export const riskLabels: Record<Language, Record<Risk, string>> = {
  en: { LOW: 'Low risk', MEDIUM: 'Medium risk', HIGH: 'High risk', UNAVAILABLE: 'Analysis unavailable' },
  si: { LOW: 'අඩු අවදානම', MEDIUM: 'මධ්‍යම අවදානම', HIGH: 'ඉහළ අවදානම', UNAVAILABLE: 'විශ්ලේෂණය ලබාගත නොහැක' },
  ta: { LOW: 'குறைந்த ஆபத்து', MEDIUM: 'மிதமான ஆபத்து', HIGH: 'அதிக ஆபத்து', UNAVAILABLE: 'பகுப்பாய்வு கிடைக்கவில்லை' },
  ur: { LOW: 'کم خطرہ', MEDIUM: 'درمیانہ خطرہ', HIGH: 'زیادہ خطرہ', UNAVAILABLE: 'تجزیہ دستیاب نہیں' },
};

export const connectionGuidance: Record<Language, { summary: string; actionSteps: string[] }> = {
  en: {
    summary: 'Could not reach the message scanner.',
    actionSteps: ['Avoid opening unfamiliar links or sharing personal details.', 'Verify the sender through an official channel you find independently.'],
  },
  si: {
    summary: 'පණිවිඩ පරීක්ෂකයට සම්බන්ධ විය නොහැකි විය.',
    actionSteps: ['නොදන්නා සබැඳි විවෘත කිරීමෙන් සහ පුද්ගලික තොරතුරු බෙදාගැනීමෙන් වළකින්න.', 'ඔබම සොයාගත් නිල සම්බන්ධතා මාර්ගයකින් යවන්නා තහවුරු කරගන්න.'],
  },
  ta: {
    summary: 'செய்திப் பகுப்பாய்வு சேவையை அணுக முடியவில்லை.',
    actionSteps: ['அறிமுகமில்லாத இணைப்புகளைத் திறக்கவோ தனிப்பட்ட தகவல்களைப் பகிரவோ வேண்டாம்.', 'நீங்களே கண்டறிந்த அதிகாரப்பூர்வ வழி மூலம் அனுப்புநரைச் சரிபார்க்கவும்.'],
  },
  ur: {
    summary: 'پیغامات کا تجزیہ کرنے والی سروس سے رابطہ نہیں ہو سکا۔',
    actionSteps: ['نامعلوم لنکس نہ کھولیں اور ذاتی معلومات شیئر نہ کریں۔', 'کسی ایسے سرکاری ذریعے سے بھیجنے والے کی تصدیق کریں جو آپ نے خود تلاش کیا ہو۔'],
  },
};
export const resultCopy = {
  en: {
    title: 'Analysis result', flags: 'Warning signs', steps: 'What you can do',
    verify: 'Verify the sender or request through a channel you find independently, even if few warning signs appear.',
    offline: 'Check without AI', incident: 'What happened?', plan: 'Start action plan',
  },
  si: {
    title: 'විශ්ලේෂණ ප්‍රතිඵලය', flags: 'අනතුරු ඇඟවීමේ ලකුණු', steps: 'ඔබට කළ හැකි දේ',
    verify: 'අනතුරු ලකුණු අඩු වුවත්, ඔබම සොයාගත් වෙනත් මාර්ගයකින් පණිවිඩය එවූ පුද්ගලයා හෝ ඉල්ලීම තහවුරු කරන්න.',
    offline: 'AI නොමැතිව පරීක්ෂා කරන්න', incident: 'සිදු වූයේ කුමක්ද?', plan: 'ක්‍රියා සැලැස්ම අරඹන්න',
  },
  ta: {
    title: 'பகுப்பாய்வு முடிவு', flags: 'எச்சரிக்கை அறிகுறிகள்', steps: 'நீங்கள் செய்யக்கூடியவை',
    verify: 'எச்சரிக்கை அறிகுறிகள் குறைவாக இருந்தாலும், நீங்களே கண்டறிந்த வேறொரு வழியில் அனுப்புநரை அல்லது கோரிக்கையைச் சரிபார்க்கவும்.',
    offline: 'AI இல்லாமல் சரிபார்க்கவும்', incident: 'என்ன நடந்தது?', plan: 'செயல் திட்டத்தைத் தொடங்குங்கள்',
  },
  ur: {
    title: 'تجزیے کا نتیجہ', flags: 'خطرے کی نشانیاں', steps: 'آپ کیا کر سکتے ہیں',
    verify: 'خطرے کی نشانیاں کم بھی ہوں تو اپنے طور پر تلاش کیے گئے کسی دوسرے ذریعے سے بھیجنے والے یا درخواست کی تصدیق کریں۔',
    offline: 'اے آئی کے بغیر جانچیں', incident: 'کیا ہوا؟', plan: 'عملی منصوبہ شروع کریں',
  },
} as const;
