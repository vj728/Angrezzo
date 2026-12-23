import React from "react";
import { SafeAreaView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { KiteLogo } from "./src/components/KiteLogo";
import { COLORS, SPACE } from "./src/theme";

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <KiteLogo size={140} />
        <Text style={styles.title}>Angrezzo</Text>
        <Text style={styles.subtitle}>हिंदी से अंग्रेज़ी सीखें</Text>
        <Text style={styles.note}>Step 1 scaffold ready</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.navy,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACE.lg,
  },
  title: {
    marginTop: SPACE.md,
    fontSize: 34,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: 0.4,
  },
  subtitle: {
    marginTop: SPACE.xs,
    fontSize: 18,
    color: COLORS.skyLight,
  },
  note: {
    marginTop: SPACE.lg,
    fontSize: 14,
    color: COLORS.textMuted,
  },
});
