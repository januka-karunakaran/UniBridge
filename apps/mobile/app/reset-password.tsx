import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { StatusBanner } from "../components/status-banner";
import { MobileApiClient } from "../lib/api-client";
import {
  MOBILE_COLORS,
  MOBILE_HIT_TARGET_MIN,
  MOBILE_RADII,
  MOBILE_SPACING,
} from "../theme/tokens";

export interface ResetPasswordScreenProps {
  client?: MobileApiClient;
  initialToken?: string;
  onPasswordReset?: () => void;
}

export default function MobileResetPasswordScreen({
  client = new MobileApiClient(),
  initialToken = "",
  onPasswordReset,
}: ResetPasswordScreenProps) {
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleReset() {
    setError(null);
    setSuccess(null);
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      await client.confirmPasswordReset(token, newPassword);
      setSuccess("Your password has been updated.");
      onPasswordReset?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reset password.");
    }
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Reset Password
      </Text>
      {error ? (
        <StatusBanner tone="warning" title="Reset failed" description={error} />
      ) : null}
      {success ? (
        <StatusBanner tone="info" title="Password updated" description={success} />
      ) : null}
      <TextInput
        accessibilityLabel="Reset Token"
        placeholder="One-time reset token"
        autoCapitalize="none"
        value={token}
        onChangeText={setToken}
        style={styles.input}
      />
      <TextInput
        accessibilityLabel="New Password"
        placeholder="New Password"
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
        style={styles.input}
      />
      <TextInput
        accessibilityLabel="Confirm Password"
        placeholder="Confirm Password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        style={styles.input}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Reset password"
        onPress={() => void handleReset()}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Reset password</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: MOBILE_SPACING.xl,
    gap: MOBILE_SPACING.md,
    backgroundColor: MOBILE_COLORS.background,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: MOBILE_COLORS.textPrimary,
  },
  input: {
    minHeight: MOBILE_HIT_TARGET_MIN,
    borderWidth: 1,
    borderColor: MOBILE_COLORS.border,
    borderRadius: MOBILE_RADII.sm,
    backgroundColor: MOBILE_COLORS.surface,
    paddingHorizontal: MOBILE_SPACING.md,
    fontSize: 15,
    color: MOBILE_COLORS.textPrimary,
  },
  button: {
    minHeight: MOBILE_HIT_TARGET_MIN,
    borderRadius: MOBILE_RADII.md,
    backgroundColor: MOBILE_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: MOBILE_COLORS.surface,
    fontSize: 15,
    fontWeight: "600",
  },
});
