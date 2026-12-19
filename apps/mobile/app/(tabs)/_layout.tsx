import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#3730A3",
        tabBarInactiveTintColor: "#475569",
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTitleStyle: { color: "#0F172A", fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "UniBridge",
          tabBarLabel: "Home",
        }}
      />
      <Tabs.Screen
        name="study"
        options={{
          title: "Study",
          tabBarLabel: "Study",
        }}
      />
      <Tabs.Screen
        name="help"
        options={{
          title: "Help & Integrity",
          tabBarLabel: "Help",
        }}
      />
    </Tabs>
  );
}
