import type { ChordQuality } from "./ear-training-modes";

export const intervals = {
  1: "Maza sekunda",
  2: "Liela sekunda",
  3: "Maza terca",
  4: "Liela terca",
  5: "Tīra kvarta",
  6: "Tritons",
  7: "Tīra kvinta",
  8: "Maza seksta",
  9: "Liela seksta",
} as const;

export type Interval = keyof typeof intervals;
export type EarAnswer = Interval | ChordQuality;
export type AudioGroup = { notes: readonly number[]; at: number; duration: number };
export type EarTrainingLevel = "easy" | "hard";
export type Tuning = 440 | 442;
export type NotePair = readonly [start: number, end: number];

type Exercise = { notes: NotePair; interval: Interval };

export const demo: NotePair = [60, 64];
export const choicesByLevel = {
  easy: [3, 4, 5, 7],
  hard: [1, 2, 5, 6, 7, 8, 9],
} as const satisfies Record<EarTrainingLevel, readonly Interval[]>;

const firstExercises: readonly Exercise[] = [
  { notes: [69, 72], interval: 3 },
  { notes: [62, 66], interval: 4 },
  { notes: [64, 69], interval: 5 },
  { notes: [67, 74], interval: 7 },
];
const followUpExercises: readonly Exercise[] = [
  { notes: [64, 67], interval: 3 },
  { notes: [67, 71], interval: 4 },
  { notes: [69, 74], interval: 5 },
  { notes: [60, 67], interval: 7 },
];

function shuffle(exercises: readonly Exercise[], random: () => number) {
  const result = [...exercises];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function variedExercises(random: () => number) {
  const rising = choicesByLevel.hard.map((interval) => {
    const root = 55 + Math.floor(random() * 15);
    return { notes: [root, root + interval], interval } satisfies Exercise;
  });
  const falling = choicesByLevel.hard.map((interval) => {
    const root = 64 + Math.floor(random() * 15);
    return { notes: [root, root - interval], interval } satisfies Exercise;
  });
  // Mix directions within a deck, keeping one of each direction for every answer.
  const mixed = shuffle([...rising, ...falling], random);
  const result: Exercise[] = [];
  while (mixed.length) {
    const next = mixed.findIndex((item) => item.interval !== result.at(-1)?.interval);
    if (next === -1) {
      // The sole remaining interval would repeat; insert it at a different boundary.
      const last = mixed.shift()!;
      const other = result.findIndex((item, index) =>
        item.interval !== last.interval && result[index - 1]?.interval !== last.interval);
      result.splice(other < 0 ? 0 : other, 0, last);
    } else {
      result.push(mixed.splice(next, 1)[0]);
    }
  }
  return result;
}

export function createTraining(random = Math.random, level: EarTrainingLevel = "easy") {
  if (level === "hard") return variedExercises(random);
  const first = shuffle(firstExercises, random);
  const followUp = shuffle(followUpExercises, random);
  const [firstFollowUp] = followUp;
  if (firstFollowUp && first.at(-1)?.interval === firstFollowUp.interval) {
    followUp.shift();
    followUp.push(firstFollowUp);
  }
  return [...first, ...followUp];
}

export type Round = {
  firstSelected: EarAnswer | null;
  outcome: { correct: true } | { correct: false; selected: EarAnswer } | null;
};

export const freshRound: Round = { firstSelected: null, outcome: null };

export function answerRound(round: Round, expected: EarAnswer, selected: EarAnswer): Round {
  if (round.outcome) return round;
  const correct = expected === selected;
  return {
    firstSelected: round.firstSelected ?? selected,
    outcome: correct ? { correct: true } : { correct: false, selected },
  };
}

export function retryRound(round: Round): Round {
  return round.outcome?.correct === false ? { ...round, outcome: null } : round;
}

export type RoundResult = {
  firstSelected: EarAnswer;
  expected: EarAnswer;
  corrected: boolean;
};

export function finishRound(round: Round, expected: EarAnswer): RoundResult | null {
  if (round.firstSelected === null) return null;
  return {
    firstSelected: round.firstSelected,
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
  return [[start, start + Math.sign(end - start) * selected], exercise.notes];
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
