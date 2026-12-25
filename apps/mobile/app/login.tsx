import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { StatusBanner } from "../components/status-banner";
import { MobileApiClient } from "../lib/api-client";
import { type TokenStorage } from "../lib/token-storage";
import {
  MOBILE_COLORS,
  MOBILE_HIT_TARGET_MIN,
  MOBILE_RADII,
  MOBILE_SPACING,
} from "../theme/tokens";

export interface LoginScreenProps {
  client?: MobileApiClient;
  tokenStorage?: TokenStorage;
  onAuthenticated?: (email: string) => void;
}

export default function MobileLoginScreen({
  client = new MobileApiClient(),
  tokenStorage,
  onAuthenticated,
}: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleLogin() {
    setError(null);
    setSuccess(null);
    try {
      const session = await client.login(email, password);
      await tokenStorage?.saveSession(session);
      setSuccess(`Signed in as ${session.user.email}`);
      onAuthenticated?.(session.user.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    }
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Sign in to UniBridge
      </Text>
      {error ? (
        <StatusBanner tone="warning" title="Sign-in failed" description={error} />
      ) : null}
      {success ? (
        <StatusBanner tone="info" title="Authenticated" description={success} />
      ) : null}
      <TextInput
        accessibilityLabel="University Email"
        placeholder="student@uni.lk"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />
      <TextInput
        accessibilityLabel="Password"
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sign in"
        onPress={() => void handleLogin()}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Sign in</Text>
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
    borderRadius: MOBILE_RADII.sm,
    backgroundColor: MOBILE_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
