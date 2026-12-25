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

export interface RegisterScreenProps {
  client?: MobileApiClient;
  onRegistered?: (email: string) => void;
}

export default function MobileRegisterScreen({
  client = new MobileApiClient(),
  onRegistered,
}: RegisterScreenProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRegister() {
    setError(null);
    setSuccess(null);
    try {
      await client.register(fullName, email, password);
      setSuccess(`Account created for ${email}`);
      onRegistered?.(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register.");
    }
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Create UniBridge Account
      </Text>
      {error ? (
        <StatusBanner tone="warning" title="Registration failed" description={error} />
      ) : null}
      {success ? (
        <StatusBanner tone="info" title="Account created" description={success} />
      ) : null}
      <TextInput
        accessibilityLabel="Full Name"
        placeholder="Nimal Perera"
        value={fullName}
        onChangeText={setFullName}
        style={styles.input}
      />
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
        accessibilityLabel="Create account"
        onPress={() => void handleRegister()}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Create account</Text>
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
