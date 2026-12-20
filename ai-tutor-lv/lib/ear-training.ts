import type { ChordQuality } from "./ear-training-modes";

export const intervals = {
  0: "Tīra prīma",
  1: "Maza sekunda",
  2: "Liela sekunda",
  3: "Maza terca",
  4: "Liela terca",
  5: "Tīra kvarta",
  6: "Tritons",
  7: "Tīra kvinta",
  8: "Maza seksta",
  9: "Liela seksta",
  10: "Maza septīma",
  11: "Liela septīma",
  12: "Tīra oktāva",
  13: "Maza nona",
  14: "Liela nona",
  15: "Maza decīma",
  16: "Liela decīma",
} as const;

export type Interval = keyof typeof intervals;
export type EarAnswer = Interval | ChordQuality;
export type EarGuess = EarAnswer | "unrecognized";
export type AudioGroup = { notes: readonly number[]; at: number; duration: number };
export type EarTrainingLevel = "easy" | "medium" | "hard";
export type Tuning = 440 | 442;
export type NotePair = readonly [start: number, end: number];

type Exercise = { notes: NotePair; interval: Interval };

export const demo: NotePair = [60, 64];
export const choicesByLevel = {
  easy: [0, 1, 2, 3, 4, 5, 6, 7],
  medium: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  hard: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
} as const satisfies Record<EarTrainingLevel, readonly Interval[]>;

function shuffle<T>(exercises: readonly T[], random: () => number) {
  const result = [...exercises];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function createTraining(random = Math.random, level: EarTrainingLevel = "easy") {
  const options: readonly Interval[] = choicesByLevel[level];
  const directional = options.filter(interval => interval !== 0);
  const descending = new Set(level === "easy" ? []
    : shuffle(directional, random).slice(0, directional.length / 2));
  const exercises = options.map((interval): Exercise => {
    const low = 54 + Math.floor(random() * (25 - interval));
    const high = low + interval;
    return { interval, notes: interval !== 0 && descending.has(interval) ? [high, low] : [low, high] };
  });
  return shuffle(exercises, random);
}

export type Round = {
  firstSelected: EarGuess | null;
  firstInput?: string;
  outcome: { correct: true } | { correct: false; selected: EarGuess } | null;
};

export const freshRound: Round = { firstSelected: null, outcome: null };

export function answerRound(round: Round, expected: EarAnswer, selected: EarGuess, input?: string): Round {
  if (round.outcome) return round;
  const correct = expected === selected;
  return {
    firstSelected: round.firstSelected ?? selected,
    ...(round.firstSelected === null && input !== undefined ? { firstInput: input } : round.firstInput !== undefined ? { firstInput: round.firstInput } : {}),
    outcome: correct ? { correct: true } : { correct: false, selected },
  };
}

export function retryRound(round: Round): Round {
  return round.outcome?.correct === false ? { ...round, outcome: null } : round;
}

export type RoundResult = {
  firstSelected: EarGuess;
  firstInput?: string;
  expected: EarAnswer;
  corrected: boolean;
};

export function finishRound(round: Round, expected: EarAnswer): RoundResult | null {
  if (round.firstSelected === null) return null;
  return {
    firstSelected: round.firstSelected,
    ...(round.firstInput !== undefined ? { firstInput: round.firstInput } : {}),
    expected,
    corrected: round.firstSelected !== expected && round.outcome?.correct === true,
  };
}

export function scoreTraining(results: readonly RoundResult[]) {
  const firstCorrect = results.filter(({ firstSelected, expected }) => firstSelected === expected).length;
  return {
    firstCorrect,
    firstIncorrect: results.length - firstCorrect,
    corrected: results.filter(({ corrected }) => corrected).length,
  };
}

export function compareIntervals(exercise: Exercise, selected: Interval): readonly [NotePair, NotePair] {
  const [start, end] = exercise.notes;
  return [[start, start + (end < start ? -1 : 1) * selected], exercise.notes];
}

export function midiToFrequency(midi: number, tuning: Tuning = 440): number {
  return tuning * 2 ** ((midi - 69) / 12);
}

export class EarTrainingAudio {
  private context: AudioContext | null = null;
  private playback: AbortController | null = null;

  stop() {
    this.playback?.abort();
    this.playback = null;
  }

  dispose() {
    this.stop();
    void this.context?.close().catch(() => undefined);
    this.context = null;
  }

  async play(groups: readonly AudioGroup[], tuning: Tuning): Promise<boolean> {
    if (!groups.length) return false;
    this.stop();
    const playback = new AbortController();
    this.playback = playback;
    const { signal } = playback;

    try {
      const context = this.context ??= new AudioContext();
      if (context.state !== "running") await context.resume();
      if (signal.aborted) return false;
      if (context.state !== "running") throw new Error("Audio context is not running");

      const start = context.currentTime + 0.03;
      const tones = groups.flatMap(({ notes, at, duration }) => notes.map((midi) => ({
        frequency: midiToFrequency(midi, tuning),
        time: start + at, duration, volume: .15 / Math.sqrt(notes.length),
      })));

      return await new Promise<boolean>((resolve) => {
        signal.addEventListener("abort", () => resolve(false), { once: true });

        let remaining = tones.length;
        tones.forEach(({ frequency, time, duration, volume }) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const end = time + duration;

          function disconnect() {
            signal.removeEventListener("abort", cancel);
            oscillator.disconnect();
            gain.disconnect();
          }

          function cancel() {
            oscillator.stop();
            disconnect();
          }

          oscillator.frequency.setValueAtTime(frequency, time);
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(volume, time + 0.03);
          gain.gain.linearRampToValueAtTime(volume, end - 0.05);
          gain.gain.linearRampToValueAtTime(0, end);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.onended = () => {
            disconnect();
            if (--remaining === 0) resolve(!signal.aborted);
          };
          oscillator.start(time);
          signal.addEventListener("abort", cancel, { once: true });
          oscillator.stop(end);
        });
      });
    } catch (error) {
      if (signal.aborted) return false;
      playback.abort();
      throw error;
    } finally {
      if (this.playback === playback) this.playback = null;
    }
  }
}
