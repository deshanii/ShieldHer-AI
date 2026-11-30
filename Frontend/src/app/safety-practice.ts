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
