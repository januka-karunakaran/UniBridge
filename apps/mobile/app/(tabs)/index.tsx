import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <ScrollView
      contentContainerStyle={styles.container}
      accessibilityRole="scrollbar"
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Mobile Foundation Active</Text>
      </View>
      <Text accessibilityRole="header" style={styles.heading}>
        Focused university learning, grounded in your course materials
      </Text>
      <Text style={styles.body}>
        UniBridge brings together structured module resources, a
        permission-aware multilingual AI tutor (Simple English, தமிழ், සිංහල),
        and peer mentorship.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Incremental Release</Text>
        <Text style={styles.cardBody}>
          This Expo foundation establishes navigation, strict TypeScript, and
          CI verification. Domain workflows are enabled progressively.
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
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#CCFBF1",
    borderColor: "#99F6E4",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: "#115E59",
    fontSize: 12,
    fontWeight: "600",
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0F172A",
    lineHeight: 32,
  },
  body: {
    fontSize: 15,
    color: "#334155",
    lineHeight: 22,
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
