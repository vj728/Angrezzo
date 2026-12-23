// On-device English audio playback using expo-speech.
// Prefers Indian English (en-IN) if available, falling back to US English (en-US).

import * as Speech from "expo-speech";

export interface SpeakOptions {
  /** Play slower (0.65x) for learners listening carefully. */
  slow?: boolean;
  onStart?: () => void;
  onDone?: () => void;
  onError?: () => void;
}

let preferredLang: string | null = null;

async function resolveEnglishLanguage(): Promise<string> {
  if (preferredLang) return preferredLang;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const hasEnIN = voices.some((v) => v.language?.toLowerCase() === "en-in");
    preferredLang = hasEnIN ? "en-IN" : "en-US";
  } catch {
    preferredLang = "en-US";
  }
  return preferredLang;
}

export async function speakEnglish(
  text: string,
  options: SpeakOptions = {}
): Promise<void> {
  try {
    Speech.stop();
  } catch {
    // Ignore stop errors if nothing is currently playing.
  }

  const language = await resolveEnglishLanguage();
  Speech.speak(text, {
    language,
    rate: options.slow ? 0.65 : 0.95,
    pitch: 1.0,
    onStart: options.onStart,
    onDone: options.onDone,
    onStopped: options.onDone,
    onError: options.onError,
  });
}

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // Ignore stop errors.
  }
}
