// Sample Hindi-to-English lesson data for Angrezzo v1.
// Word pictures are PNG renders of Lexicommons' open-licensed SVGs (CC BY-SA 4.0)
// from public/pictures/, pre-rendered so CSS var() colors display identically on Android.

import type { ImageSourcePropType } from "react-native";

export interface WordItem {
  /** FSRS concept key, e.g. "w:water". */
  concept: string;
  /** English word to learn. */
  english: string;
  /** Hindi meaning in Devanagari. */
  hindi: string;
  /** Simple Hindi-friendly pronunciation of the English word. */
  pronunciationHi: string;
  /** Short example sentence in English. */
  exampleEn: string;
  /** Hindi meaning of the example sentence. */
  exampleHi: string;
  /** Bundled PNG illustration. */
  image: ImageSourcePropType;
}

export interface Lesson {
  id: string;
  number: number;
  titleHi: string;
  titleEn: string;
  descriptionHi: string;
  unlocked: boolean;
  words: WordItem[];
}

export const LESSONS: Lesson[] = [
  {
    id: "lesson-1-everyday",
    number: 1,
    titleHi: "रोज़मर्रा के शब्द",
    titleEn: "Everyday Words",
    descriptionHi: "6 आसान शब्द सीखें — चित्र, हिंदी अर्थ और आवाज़ के साथ।",
    unlocked: true,
    words: [
      {
        concept: "w:water",
        english: "Water",
        hindi: "पानी",
        pronunciationHi: "वॉटर",
        exampleEn: "I drink water.",
        exampleHi: "मैं पानी पीता/पीती हूँ।",
        image: require("../../assets/words/water.png"),
      },
      {
        concept: "w:tea",
        english: "Tea",
        hindi: "चाय",
        pronunciationHi: "टी",
        exampleEn: "This is hot tea.",
        exampleHi: "यह गरम चाय है।",
        image: require("../../assets/words/tea.png"),
      },
      {
        concept: "w:milk",
        english: "Milk",
        hindi: "दूध",
        pronunciationHi: "मिल्क",
        exampleEn: "Give me some milk.",
        exampleHi: "मुझे थोड़ा दूध दो।",
        image: require("../../assets/words/milk.png"),
      },
      {
        concept: "w:apple",
        english: "Apple",
        hindi: "सेब",
        pronunciationHi: "ऐपल",
        exampleEn: "I eat an apple.",
        exampleHi: "मैं एक सेब खाता/खाती हूँ।",
        image: require("../../assets/words/apple.png"),
      },
      {
        concept: "w:book",
        english: "Book",
        hindi: "किताब",
        pronunciationHi: "बुक",
        exampleEn: "This is my book.",
        exampleHi: "यह मेरी किताब है।",
        image: require("../../assets/words/book.png"),
      },
      {
        concept: "w:house",
        english: "House",
        hindi: "घर",
        pronunciationHi: "हाउस",
        exampleEn: "That is a big house.",
        exampleHi: "वह एक बड़ा घर है।",
        image: require("../../assets/words/house.png"),
      },
    ],
  },
  {
    id: "lesson-2-greetings",
    number: 2,
    titleHi: "अभिवादन और परिचय",
    titleEn: "Greetings & Introductions",
    descriptionHi: "जल्द आ रहा है — नमस्ते, धन्यवाद और परिचय।",
    unlocked: false,
    words: [],
  },
  {
    id: "lesson-3-numbers",
    number: 3,
    titleHi: "गिनती और समय",
    titleEn: "Numbers & Time",
    descriptionHi: "जल्द आ रहा है — 1 से 10 और रोज़ के वाक्य।",
    unlocked: false,
    words: [],
  },
];

export const SAMPLE_LESSON = LESSONS[0];
