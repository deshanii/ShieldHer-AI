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
