import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function StudyScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Study Modules & Tutor
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Source-Grounded Study</Text>
        <Text style={styles.cardBody}>
          Module resources, multilingual AI tutor threads, and peer mentor
          bookings will appear here once authentication and API endpoints are
          connected.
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
