"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseQuizTimerOptions {
  durationSeconds?: number;
  isActive: boolean;
  questionKey: string | number;
  onTimeUp: () => void;
}

export function useQuizTimer({
  durationSeconds = 15,
  isActive,
  questionKey,
  onTimeUp,
}: UseQuizTimerOptions) {
  const [timerState, setTimerState] = useState({
    questionKey,
    secondsLeft: durationSeconds,
  });
  const onTimeUpRef = useRef(onTimeUp);
  const expiredForKeyRef = useRef<string | number | null>(null);
  const secondsLeft =
    timerState.questionKey === questionKey
      ? timerState.secondsLeft
      : durationSeconds;

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    expiredForKeyRef.current = null;
  }, [durationSeconds, questionKey]);

  useEffect(() => {
    if (!isActive) return;

    const intervalId = window.setInterval(() => {
      setTimerState((previousState) => {
        const previousSeconds =
          previousState.questionKey === questionKey
            ? previousState.secondsLeft
            : durationSeconds;

        if (previousSeconds <= 1) {
          window.clearInterval(intervalId);
          if (expiredForKeyRef.current !== questionKey) {
            expiredForKeyRef.current = questionKey;
            queueMicrotask(() => onTimeUpRef.current());
          }
          return { questionKey, secondsLeft: 0 };
        }
        return {
          questionKey,
          secondsLeft: previousSeconds - 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [durationSeconds, isActive, questionKey]);

  const resetTimer = useCallback(() => {
    expiredForKeyRef.current = null;
    setTimerState({ questionKey, secondsLeft: durationSeconds });
  }, [durationSeconds, questionKey]);

  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((secondsLeft / durationSeconds) * 100))
  );

  return {
    secondsLeft,
    progressPercent,
    isUrgent: secondsLeft <= 5 && secondsLeft > 0,
    resetTimer,
  };
}
