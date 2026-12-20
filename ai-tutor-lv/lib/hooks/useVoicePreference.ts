"use client";

import { useCallback, useSyncExternalStore } from "react";
import { parseVoicePreference, voicePreferenceKey, type VoicePreference } from "@/lib/voice-preference";

const deviceDefault = () => "device" as const;

export function useVoicePreference(accountId: string | null) {
  const key = accountId ? voicePreferenceKey(accountId) : null;
  const subscribe = useCallback((update: () => void) => {
    if (!key) return () => undefined;
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) update();
    }
    function onLocalChange() { update(); }
    window.addEventListener("storage", onStorage);
    window.addEventListener(key, onLocalChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(key, onLocalChange);
    };
  }, [key]);
  const read = useCallback(() => {
    if (!key) return "device";
    try { return parseVoicePreference(window.localStorage.getItem(key)); }
    catch { return "device"; }
  }, [key]);
  const preference = useSyncExternalStore(subscribe, read, deviceDefault);

  function save(next: VoicePreference) {
    if (!key) return false;
    try {
      if (next === "device") window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, next);
    } catch { return false; }
    window.dispatchEvent(new Event(key));
    return true;
  }
  return { preference, save };
}
