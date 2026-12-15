export type SupportedLocaleCode = "en" | "ta" | "si";

export interface DesignTokens {
  colors: {
    primary: string;
    primaryHover: string;
    primarySoft: string;
    accent: string;
    accentSoft: string;
    canvas: string;
    surface: string;
    subtle: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    focusRing: string;
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
  typography: {
    fontStack: readonly string[];
    baseLineHeight: number;
    multilingualLineHeight: number;
  };
  radii: {
    sm: string;
    md: string;
    lg: string;
  };
}

export const DESIGN_TOKENS: DesignTokens = {
  colors: {
    primary: "#3730a3",
    primaryHover: "#312e81",
    primarySoft: "#eef2ff",
    accent: "#0f766e",
    accentSoft: "#f0fdfa",
    canvas: "#f8fafc",
    surface: "#ffffff",
    subtle: "#f1f5f9",
    textPrimary: "#0f172a",
    textSecondary: "#334155",
    textMuted: "#475569",
    focusRing: "#4338ca",
    success: "#15803d",
    warning: "#b45309",
    danger: "#b91c1c",
    info: "#0369a1",
  },
  typography: {
    fontStack: [
      "Noto Sans",
      "Noto Sans Tamil",
      "Noto Sans Sinhala",
      "system-ui",
      "sans-serif",
    ],
    baseLineHeight: 1.55,
    multilingualLineHeight: 1.7,
  },
  radii: {
    sm: "0.375rem",
    md: "0.5rem",
    lg: "0.75rem",
  },
};

export function getFontFamilyCssValue(): string {
  return DESIGN_TOKENS.typography.fontStack
    .map((entry) => (entry.includes(" ") ? `"${entry}"` : entry))
    .join(", ");
}
