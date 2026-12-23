import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  SUPPORTED_MOBILE_LOCALES,
  type SupportedLocaleCode,
} from "../lib/locales";
import {
  MOBILE_COLORS,
  MOBILE_HIT_TARGET_MIN,
  MOBILE_RADII,
  MOBILE_SPACING,
} from "../theme/tokens";

export interface LocaleSelectorProps {
  initialLocale?: SupportedLocaleCode;
  onSelectLocale?: (code: SupportedLocaleCode) => void;
}

export function LocaleSelector({
  initialLocale = "en",
  onSelectLocale,
}: LocaleSelectorProps) {
  const [selected, setSelected] = useState<SupportedLocaleCode>(initialLocale);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Preferred study language"
      style={styles.row}
    >
      {SUPPORTED_MOBILE_LOCALES.map((locale) => {
        const active = locale.code === selected;
        return (
          <Pressable
            key={locale.code}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={`Switch language to ${locale.englishName}`}
            onPress={() => {
              setSelected(locale.code);
              onSelectLocale?.(locale.code);
            }}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {locale.nativeLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: MOBILE_SPACING.sm,
  },
  chip: {
    minHeight: MOBILE_HIT_TARGET_MIN,
    justifyContent: "center",
    paddingHorizontal: MOBILE_SPACING.md,
    paddingVertical: MOBILE_SPACING.sm,
    borderRadius: MOBILE_RADII.pill,
    borderWidth: 1,
    borderColor: MOBILE_COLORS.border,
    backgroundColor: MOBILE_COLORS.surface,
  },
  chipActive: {
    borderColor: MOBILE_COLORS.primary,
    backgroundColor: MOBILE_COLORS.primarySoft,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
    color: MOBILE_COLORS.textSecondary,
  },
  chipTextActive: {
    color: MOBILE_COLORS.primary,
    fontWeight: "700",
  },
});
