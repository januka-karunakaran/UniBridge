import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { resolveSupportedLocale, SUPPORTED_LOCALES } from "@/lib/locales";
import { DESIGN_TOKENS, getFontFamilyCssValue } from "@/styles/tokens";

describe("Design tokens and multilingual typography", () => {
  it("defines CSS tokens for brand palette, focus ring, and Tamil/Sinhala font stack", () => {
    const tokensCssPath = path.resolve(
      process.cwd(),
      "src",
      "styles",
      "tokens.css",
    );
    const css = fs.readFileSync(tokensCssPath, "utf8");

    for (const customProp of [
      "--ub-primary:",
      "--ub-accent:",
      "--ub-bg-canvas:",
      "--ub-text-primary:",
      "--ub-focus-ring:",
      "--ub-font-sans:",
      "--ub-line-height-multilingual:",
      "prefers-reduced-motion",
    ]) {
      expect(css.includes(customProp)).toBe(true);
    }

    const fontStack = getFontFamilyCssValue();
    expect(fontStack).toContain("Noto Sans");
    expect(fontStack).toContain("Noto Sans Tamil");
    expect(fontStack).toContain("Noto Sans Sinhala");
    expect(DESIGN_TOKENS.typography.multilingualLineHeight).toBeGreaterThanOrEqual(
      1.6,
    );
  });

  it("supports English, Tamil, and Sinhala locale metadata with fallback", () => {
    expect(SUPPORTED_LOCALES.map((l) => l.code)).toEqual(["en", "ta", "si"]);
    expect(resolveSupportedLocale("ta").nativeLabel).toBe("தமிழ்");
    expect(resolveSupportedLocale("SI").nativeLabel).toBe("සිංහල");
    expect(resolveSupportedLocale("unknown").code).toBe("en");
  });
});
