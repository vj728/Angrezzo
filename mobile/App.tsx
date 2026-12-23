import React, { useState } from "react";
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { KiteLogo } from "./src/components/KiteLogo";
import { SAMPLE_LESSON, type WordItem } from "./src/data/lessons";
import { speakEnglish } from "./src/audio/speak";
import { COLORS, RADIUS, SPACE } from "./src/theme";

/**
 * Step 3 preview screen: shows all 6 sample words with their PNG pictures,
 * Hindi meanings, Devanagari pronunciation hints, example sentences,
 * and tap-to-hear English audio (normal & slow).
 */
export default function App() {
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const play = (key: string, text: string, slow = false) => {
    setSpeakingKey(key);
    void speakEnglish(text, {
      slow,
      onDone: () => setSpeakingKey((cur) => (cur === key ? null : cur)),
      onError: () => setSpeakingKey((cur) => (cur === key ? null : cur)),
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <KiteLogo size={54} />
          <View style={styles.headerText}>
            <Text style={styles.brand}>Angrezzo · Step 3 Preview</Text>
            <Text style={styles.title}>
              पाठ {SAMPLE_LESSON.number}: {SAMPLE_LESSON.titleHi}
            </Text>
            <Text style={styles.subtitle}>{SAMPLE_LESSON.descriptionHi}</Text>
          </View>
        </View>

        {SAMPLE_LESSON.words.map((word: WordItem) => {
          const normalKey = `${word.concept}:normal`;
          const slowKey = `${word.concept}:slow`;
          const sentKey = `${word.concept}:sent`;

          return (
            <View key={word.concept} style={styles.card}>
              <View style={styles.cardTop}>
                <Image
                  source={word.image}
                  style={styles.picture}
                  accessibilityLabel={word.english}
                />
                <View style={styles.wordInfo}>
                  <Text style={styles.english}>{word.english}</Text>
                  <Text style={styles.pronunciation}>({word.pronunciationHi})</Text>
                  <Text style={styles.hindi}>{word.hindi}</Text>
                </View>
              </View>

              <View style={styles.audioRow}>
                <Pressable
                  style={({ pressed }) => [
                    styles.audioBtn,
                    speakingKey === normalKey && styles.audioBtnActive,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => play(normalKey, word.english, false)}
                >
                  <Text style={styles.audioBtnText}>
                    {speakingKey === normalKey ? "बोल रहा है…" : "🔊 सुनें"}
                  </Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.audioBtnSecondary,
                    speakingKey === slowKey && styles.audioBtnActive,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => play(slowKey, word.english, true)}
                >
                  <Text
                    style={[
                      styles.audioBtnSecondaryText,
                      speakingKey === slowKey && styles.audioBtnText,
                    ]}
                  >
                    🐢 धीरे
                  </Text>
                </Pressable>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.exampleBox,
                  speakingKey === sentKey && styles.exampleBoxActive,
                  pressed && styles.pressed,
                ]}
                onPress={() => play(sentKey, word.exampleEn, false)}
              >
                <Text style={styles.exampleEn}>🔊 {word.exampleEn}</Text>
                <Text style={styles.exampleHi}>{word.exampleHi}</Text>
              </Pressable>
            </View>
          );
        })}

        <Text style={styles.footer}>
          चित्र स्रोत: Lexicommons (CC BY-SA 4.0) · Step 3 review only
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.navy,
  },
  content: {
    padding: SPACE.md,
    paddingBottom: SPACE.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    marginBottom: SPACE.md,
    paddingTop: SPACE.xs,
  },
  headerText: {
    flex: 1,
  },
  brand: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.sky,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.navyCard,
    borderColor: COLORS.navyBorder,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACE.md,
    marginBottom: SPACE.md,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.md,
  },
  picture: {
    width: 88,
    height: 88,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.navyDeep,
  },
  wordInfo: {
    flex: 1,
  },
  english: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.text,
  },
  pronunciation: {
    fontSize: 15,
    color: COLORS.skyLight,
    marginTop: 2,
  },
  hindi: {
    fontSize: 20,
    fontWeight: "600",
    color: COLORS.gold,
    marginTop: 6,
  },
  audioRow: {
    flexDirection: "row",
    gap: SPACE.sm,
    marginTop: SPACE.md,
  },
  audioBtn: {
    flex: 1,
    backgroundColor: COLORS.sky,
    borderRadius: RADIUS.pill,
    paddingVertical: 11,
    alignItems: "center",
  },
  audioBtnActive: {
    backgroundColor: COLORS.skyLight,
  },
  audioBtnText: {
    color: COLORS.textOnSky,
    fontSize: 15,
    fontWeight: "700",
  },
  audioBtnSecondary: {
    backgroundColor: COLORS.skySoft,
    borderColor: COLORS.sky,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingVertical: 11,
    paddingHorizontal: SPACE.md,
    alignItems: "center",
  },
  audioBtnSecondaryText: {
    color: COLORS.skyLight,
    fontSize: 15,
    fontWeight: "600",
  },
  exampleBox: {
    marginTop: SPACE.sm,
    backgroundColor: COLORS.navyDeep,
    borderRadius: RADIUS.md,
    padding: SPACE.sm,
    borderWidth: 1,
    borderColor: COLORS.navyBorder,
  },
  exampleBoxActive: {
    borderColor: COLORS.sky,
  },
  exampleEn: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },
  exampleHi: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  pressed: {
    opacity: 0.8,
  },
  footer: {
    textAlign: "center",
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: SPACE.sm,
  },
});
