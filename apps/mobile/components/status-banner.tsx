import { StyleSheet, Text, View } from "react-native";

import {
  MOBILE_COLORS,
  MOBILE_RADII,
  MOBILE_SPACING,
} from "../theme/tokens";

export interface StatusBannerProps {
  tone?: "info" | "warning";
  title: string;
  description: string;
}

export function StatusBanner({
  tone = "info",
  title,
  description,
}: StatusBannerProps) {
  const isWarning = tone === "warning";
  return (
    <View
      accessible
      accessibilityRole={isWarning ? "alert" : "text"}
      style={[styles.base, isWarning ? styles.warning : styles.info]}
    >
      <Text
        style={[
          styles.title,
          isWarning ? styles.warningTitle : styles.infoTitle,
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.description,
          isWarning ? styles.warningDescription : styles.infoDescription,
        ]}
      >
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: MOBILE_RADII.md,
    padding: MOBILE_SPACING.lg,
    gap: MOBILE_SPACING.xs,
  },
  info: {
    backgroundColor: MOBILE_COLORS.primarySoft,
    borderColor: MOBILE_COLORS.border,
  },
  warning: {
    backgroundColor: MOBILE_COLORS.warningBg,
    borderColor: MOBILE_COLORS.warningBorder,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  infoTitle: {
    color: MOBILE_COLORS.primary,
  },
  warningTitle: {
    color: MOBILE_COLORS.warningTitle,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  infoDescription: {
    color: MOBILE_COLORS.textSecondary,
  },
  warningDescription: {
    color: MOBILE_COLORS.warningText,
  },
});
