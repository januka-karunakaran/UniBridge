export type SupportedLocaleCode = "en" | "ta" | "si";

export interface MobileLocaleInfo {
  code: SupportedLocaleCode;
  englishName: string;
  nativeLabel: string;
  sampleHeading: string;
  sampleNote: string;
}

export const SUPPORTED_MOBILE_LOCALES: readonly MobileLocaleInfo[] = [
  {
    code: "en",
    englishName: "English",
    nativeLabel: "Simple English",
    sampleHeading: "Clear explanations with preserved technical terms",
    sampleNote: "Example: Binary Search Tree (BST) traversal in O(log n) time.",
  },
  {
    code: "ta",
    englishName: "Tamil",
    nativeLabel: "தமிழ்",
    sampleHeading: "பாடநூல் ஆதாரத்துடன் கூடிய தெளிவான விளக்கம்",
    sampleNote: "எடுத்துக்காட்டு: Binary Search Tree (BST) தேடல் நேரம் O(log n).",
  },
  {
    code: "si",
    englishName: "Sinhala",
    nativeLabel: "සිංහල",
    sampleHeading: "පාඨමාලා මූලාශ්‍ර මත පදනම් වූ පැහැදිලි විස්තර",
    sampleNote: "උදාහරණය: Binary Search Tree (BST) සෙවුම් කාලය O(log n).",
  },
] as const;

export function resolveMobileLocale(code?: string): MobileLocaleInfo {
  const found = SUPPORTED_MOBILE_LOCALES.find((item) => item.code === code);
  return found ?? SUPPORTED_MOBILE_LOCALES[0]!;
}
