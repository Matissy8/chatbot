"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { cleanTextForSpeech } from "@/lib/speech-text";

import { pickLocalVoice, speechLocale, type TtsLanguage } from "@/lib/speech-voice";
export type { TtsLanguage } from "@/lib/speech-voice";

// Chrome cuts off long utterances after roughly 15 seconds, so text is read in short chunks.
const MAX_CHUNK_LENGTH = 190;

// Only one message is read at a time. Every new speak()/stop() bumps the token, which silences
// the callbacks of the previous utterance chain, and resets the button that owned it.
let sessionToken = 0;
let resetActiveButton: (() => void) | null = null;

function getSynth(): SpeechSynthesis | null {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function"
    ? window.speechSynthesis
    : null;
}

// One shared voiceschanged subscription: Safari without addEventListener only supports a single onvoiceschanged handler.
const voiceListeners = new Set<() => void>();
function notifyVoices() {
  voiceListeners.forEach((listener) => listener());
}
function subscribeVoices(listener: () => void) {
  const synth = getSynth();
  if (!synth) return () => undefined;

  voiceListeners.add(listener);
  if (voiceListeners.size === 1) {
    if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", notifyVoices);
    else synth.onvoiceschanged = notifyVoices;
  }
  return () => {
    voiceListeners.delete(listener);
    if (voiceListeners.size === 0) {
      if (typeof synth.removeEventListener === "function") synth.removeEventListener("voiceschanged", notifyVoices);
      else synth.onvoiceschanged = null;
    }
  };
}

const subscribeNothing = () => () => undefined;

function splitIntoSpeechChunks(text: string): string[] {
  // No regex lookbehind: Safari before 16.4 fails to parse it.
  const sentences = text.match(/[^.!?…]+(?:[.!?…]+|$)\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";

  const flush = () => {
    if (current) chunks.push(current);
    current = "";
  };

  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;

    if (sentence.length > MAX_CHUNK_LENGTH) {
      flush();
      for (const word of sentence.split(/\s+/)) {
        if (current && current.length + 1 + word.length > MAX_CHUNK_LENGTH) flush();
        current = current ? `${current} ${word}` : word;
      }
      continue;
    }

    if (current && current.length + 1 + sentence.length > MAX_CHUNK_LENGTH) flush();
    current = current ? `${current} ${sentence}` : sentence;
  }
  flush();
  return chunks;
}

export function useSpeechSynthesis(language: TtsLanguage = "lv") {
  const supported = useSyncExternalStore(subscribeNothing, () => getSynth() !== null, () => false);
  // Do not assume the browser default is local while its voice list loads.
  const hasPreferredVoice = useSyncExternalStore(
    subscribeVoices,
    () => {
      const voices = getSynth()?.getVoices() ?? [];
      return Boolean(pickLocalVoice(voices, language));
    },
    () => false
  );
  const [speaking, setSpeaking] = useState(false);
  const ownsSpeechRef = useRef(false);

  const claimSpeech = useCallback(() => {
    resetActiveButton?.();
    ownsSpeechRef.current = true;
    resetActiveButton = () => {
      ownsSpeechRef.current = false;
      setSpeaking(false);
    };
  }, []);

  const stop = useCallback(() => {
    sessionToken += 1;
    getSynth()?.cancel();
    resetActiveButton?.();
    resetActiveButton = null;
  }, []);

  const speak = useCallback(
    (rawText: string, onError?: () => void) => {
      const synth = getSynth();
      const voice = synth && pickLocalVoice(synth.getVoices(), language);
      if (!synth || !voice) { onError?.(); return; }

      const chunks = splitIntoSpeechChunks(cleanTextForSpeech(rawText));
      if (chunks.length === 0) return;

      sessionToken += 1;
      const token = sessionToken;
      claimSpeech();
      setSpeaking(true);

      // cancel() before speak() unsticks Chrome's queue after an interrupted utterance.
      synth.cancel();

      const finish = (failed = false) => {
        if (token !== sessionToken) return;
        sessionToken += 1;
        resetActiveButton?.();
        resetActiveButton = null;
        if (failed) onError?.();
      };

      const speakChunk = (index: number) => {
        if (token !== sessionToken) return;
        if (index >= chunks.length) {
          finish();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = speechLocale[language];
        utterance.rate = 1; // Chrome freezes above 2
        utterance.voice = voice;
        utterance.onend = () => speakChunk(index + 1);
        utterance.onerror = () => finish(true);
        try { synth.speak(utterance); } catch { finish(true); }
      };

      speakChunk(0);
    },
    [claimSpeech, language]
  );

  // Leaving the page stops only the speech this button started, not another message's.
  useEffect(
    () => () => {
      if (!ownsSpeechRef.current) return;
      sessionToken += 1;
      getSynth()?.cancel();
      resetActiveButton = null;
    },
    []
  );

  return { supported, speaking, hasPreferredVoice, speak, stop };
}
