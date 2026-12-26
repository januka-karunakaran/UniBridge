import { Injectable } from "@nestjs/common";

import type { TranslateGlossaryDto } from "./dto/translate-glossary.dto";

export interface GlossaryEntry {
  term: string;
  en: string;
  ta: string;
  si: string;
}

const DEFAULT_GLOSSARY: GlossaryEntry[] = [
  {
    term: "Binary Search Tree",
    en: "Binary Search Tree",
    ta: "இருமத் தேடல் மரம் (Binary Search Tree)",
    si: "ද්විමය සෙවුම් ගස (Binary Search Tree)",
  },
  {
    term: "Normalization",
    en: "Normalization",
    ta: "இயல்பாக்கம் (Normalization)",
    si: "සාමාන්‍යකරණය (Normalization)",
  },
  {
    term: "Recursion",
    en: "Recursion",
    ta: "மீள்வருதல் (Recursion)",
    si: "පුනරාවර්තනය (Recursion)",
  },
];

@Injectable()
export class GlossaryService {
  listTerms(language?: "en" | "ta" | "si") {
    if (!language) {
      return DEFAULT_GLOSSARY;
    }
    return DEFAULT_GLOSSARY.map((entry) => ({
      term: entry.term,
      translation: entry[language],
      language,
    }));
  }

  translateWithGlossary(dto: TranslateGlossaryDto) {
    let translated = dto.text;
    const preservedTerms: string[] = [];

    for (const entry of DEFAULT_GLOSSARY) {
      const regex = new RegExp(`\\b${entry.term}\\b`, "gi");
      if (regex.test(translated)) {
        preservedTerms.push(entry.term);
        translated = translated.replace(regex, entry[dto.targetLanguage]);
      }
    }

    return {
      targetLanguage: dto.targetLanguage,
      translatedText: translated,
      preservedTerms,
    };
  }
}
