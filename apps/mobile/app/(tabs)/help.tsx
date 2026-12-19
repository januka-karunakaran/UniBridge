import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function HelpScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Help, Privacy & Academic Integrity
      </Text>
      <View style={styles.alert}>
        <Text style={styles.alertTitle}>
          Study companion only — never an assignment ghostwriter
        </Text>
        <Text style={styles.alertBody}>
          UniBridge refuses requests to generate ready-to-submit essays or
          exam answers and never replaces official university systems.
        </Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Private by Default</Text>
        <Text style={styles.cardBody}>
          Uploaded lecture materials and AI tutor histories remain isolated to
          authorized users.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 14,
    backgroundColor: "#F8FAFC",
    flexGrow: 1,
  },
  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },
  alert: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#92400E",
  },
  alertBody: {
    fontSize: 14,
    color: "#78350F",
    lineHeight: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  cardBody: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
});
