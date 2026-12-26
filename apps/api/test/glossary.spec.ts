import { GlossaryService } from "../src/glossary/glossary.service";

describe("GlossaryService", () => {
  it("lists glossary terms and preserves technical terminology in Tamil and Sinhala", () => {
    const service = new GlossaryService();

    const taTerms = service.listTerms("ta");
    expect(taTerms.length).toBeGreaterThanOrEqual(3);

    const taResult = service.translateWithGlossary({
      text: "Study Binary Search Tree and Recursion.",
      targetLanguage: "ta",
    });
    expect(taResult.preservedTerms).toEqual(["Binary Search Tree", "Recursion"]);
    expect(taResult.translatedText).toContain("Binary Search Tree");
    expect(taResult.translatedText).toContain("இருமத் தேடல் மரம்");

    const siResult = service.translateWithGlossary({
      text: "Review Normalization.",
      targetLanguage: "si",
    });
    expect(siResult.preservedTerms).toEqual(["Normalization"]);
    expect(siResult.translatedText).toContain("සාමාන්‍යකරණය");
  });
});
