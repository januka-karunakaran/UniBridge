import type { SupportedLocaleCode } from "@/styles/tokens";

export interface LocaleDefinition {
  code: SupportedLocaleCode;
  nativeLabel: string;
  englishName: string;
  sampleHeading: string;
  sampleTermNote: string;
  timeZoneExample: string;
}

export const SUPPORTED_LOCALES: readonly LocaleDefinition[] = [
  {
    code: "en",
    nativeLabel: "Simple English",
    englishName: "English",
    sampleHeading: "Clear step-by-step explanations",
    sampleTermNote:
      "Key technical terms such as Binary Search Tree and ACID transaction stay explicit.",
    timeZoneExample: "Asia/Colombo",
  },
  {
    code: "ta",
    nativeLabel: "தமிழ்",
    englishName: "Tamil",
    sampleHeading: "தெளிவான பாட விளக்கங்கள்",
    sampleTermNote:
      "கலைச்சொற்கள் (Algorithm, Normalization) ஆங்கிலத்தில் பாதுகாக்கப்பட்டு விளக்கப்படும்.",
    timeZoneExample: "Asia/Colombo",
  },
  {
    code: "si",
    nativeLabel: "සිංහල",
    englishName: "Sinhala",
    sampleHeading: "පැහැදිලි විෂය කරුණු විස්තර",
    sampleTermNote:
      "මූලික තාක්ෂණික පද (Database Index, Recursion) ඉංග්‍රීසි නාමයෙන්ම රඳවා පැහැදිලි කෙරේ.",
    timeZoneExample: "Asia/Colombo",
  },
];

export function resolveSupportedLocale(
  candidate?: string | null,
): LocaleDefinition {
  const normalized = candidate?.trim().toLowerCase();
  return (
    SUPPORTED_LOCALES.find((locale) => locale.code === normalized) ??
    SUPPORTED_LOCALES[0]!
  );
}
