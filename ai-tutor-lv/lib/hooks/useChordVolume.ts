"use client";

import { useCallback, useRef, useState } from "react";

const STORAGE_KEY = "maestro_chord_volume";
const DEFAULT_VOLUME = 1;
const MAX_VOLUME = 2;

function readSavedVolume(): number {
  if (typeof window === "undefined") return DEFAULT_VOLUME;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) return DEFAULT_VOLUME;
    const parsed = Number(saved);
    return Number.isFinite(parsed) && parsed >= 0 && parsed <= MAX_VOLUME
      ? parsed
      : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

export function useChordVolume() {
  const [volume, setVolumeState] = useState<number>(readSavedVolume);
  const [isMuted, setIsMuted] = useState<boolean>(() => readSavedVolume() === 0);
  const lastAudibleVolumeRef = useRef(volume > 0 ? volume : DEFAULT_VOLUME);

  const setVolume = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(MAX_VOLUME, Number(next.toFixed(2))));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    if (clamped > 0) lastAudibleVolumeRef.current = clamped;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(clamped));
    } catch {
      // localStorage can be unavailable in private browsing modes.
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((previous) => {
      const nextMuted = !previous;
      if (nextMuted) {
        if (volume > 0) lastAudibleVolumeRef.current = volume;
        try {
          window.localStorage.setItem(STORAGE_KEY, "0");
        } catch {}
      } else {
        const restored = lastAudibleVolumeRef.current || DEFAULT_VOLUME;
        setVolumeState(restored);
        try {
          window.localStorage.setItem(STORAGE_KEY, String(restored));
        } catch {}
      }
      return nextMuted;
    });
  }, [volume]);

  return {
    volume,
    effectiveVolume: isMuted ? 0 : volume,
    isMuted,
    setVolume,
    toggleMute,
  };
}
