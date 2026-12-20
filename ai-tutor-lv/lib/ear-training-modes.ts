import {
  choicesByLevel, compareIntervals, createTraining, demo, type EarAnswer, type EarTrainingLevel,
  type NotePair, type AudioGroup, type RoundResult,
} from "./ear-training";

export const chordVoicings = {
  major: [0, 4, 7], minor: [0, 3, 7], diminished: [0, 3, 6], augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10], major7: [0, 4, 7, 11], minor7: [0, 3, 7, 10],
  minorMajor7: [0, 3, 7, 11], augmentedMinor7: [0, 4, 8, 10], augmentedMajor7: [0, 4, 8, 11],
  halfDiminished7: [0, 3, 6, 10], diminished7: [0, 3, 6, 9],
} as const;

export const chordChoices = {
  easy: ["major", "minor", "diminished", "dominant7"],
  hard: ["major", "minor", "diminished", "augmented", "dominant7", "major7", "minor7"],
  expert: ["major", "minor", "diminished", "augmented", "dominant7", "major7", "minor7",
    "minorMajor7", "augmentedMinor7", "augmentedMajor7", "halfDiminished7", "diminished7"],
} as const satisfies Record<"easy" | "hard" | "expert", readonly ChordQuality[]>;

export function normalizeEarSettings(settings: EarSettings): EarSettings {
  return settings.subject === "chords" && settings.context === "tonal" && settings.level === "expert"
    ? { ...settings, level: "hard" } : settings;
}

export type ChordQuality = keyof typeof chordVoicings;
export type EarSubject = "intervals" | "chords";
export type EarContext = "free" | "tonal";
export type EarSettings = { context: EarContext } & (
  | { subject: "intervals"; level: EarTrainingLevel }
  | { subject: "chords"; level: "easy" | "hard" | "expert" }
);
export type TonalKey = { tonic: number; name: string; english: string; russian: string; mode: "major" | "minor" };
export type EarExercise =
  | { kind: "interval"; interval: Extract<EarAnswer, number>; notes: NotePair; key: TonalKey | null }
  | { kind: "chord"; chord: ChordQuality; root: number; inversion: number; notes: readonly number[]; key: TonalKey | null };

const keys: readonly TonalKey[] = [
  { tonic: 60, name: "C-dur", english: "C major", russian: "до мажор", mode: "major" },
  { tonic: 65, name: "F-dur", english: "F major", russian: "фа мажор", mode: "major" },
  { tonic: 67, name: "G-dur", english: "G major", russian: "соль мажор", mode: "major" },
  { tonic: 62, name: "D-dur", english: "D major", russian: "ре мажор", mode: "major" },
  { tonic: 57, name: "a-moll", english: "A minor", russian: "ля минор", mode: "minor" },
  { tonic: 62, name: "d-moll", english: "D minor", russian: "ре минор", mode: "minor" },
  { tonic: 64, name: "e-moll", english: "E minor", russian: "ми минор", mode: "minor" },
  { tonic: 67, name: "g-moll", english: "G minor", russian: "соль минор", mode: "minor" },
];
const majorScale = [0, 2, 4, 5, 7, 9, 11];
const naturalMinor = [0, 2, 3, 5, 7, 8, 10];
const harmonicMinor = [0, 2, 3, 5, 7, 8, 11];
const choose = <T>(options: readonly T[], random: () => number) => options[Math.floor(random() * options.length)]!;
const pitchClass = (n: number) => ((n % 12) + 12) % 12;

function shuffle<T>(input: readonly T[], random: () => number) {
  const values = [...input];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function scaleOf(key: TonalKey) {
  return key.mode === "major" ? majorScale : naturalMinor;
}

export function isInKey(note: number, key: TonalKey) {
  return scaleOf(key).includes(pitchClass(note - key.tonic));
}

export function chordNotes(root: number, quality: ChordQuality, inversion = 0): readonly number[] {
  const notes: number[] = chordVoicings[quality].map((distance) => root + distance);
  for (let i = 0; i < inversion % notes.length; i++) notes.push(notes.shift()! + 12);
  return notes;
}

function tonalRoots(key: TonalKey, quality: ChordQuality) {
  const scales = key.mode === "major" ? [majorScale] : [naturalMinor, harmonicMinor];
  const voicing = chordVoicings[quality];
  // In the tonal context, the dominant seventh is always a V7, not merely a chord of that shape.
  const degrees = quality === "dominant7" ? [7] : scales[0];
  return degrees.filter(degree => scales.some(scale =>
    voicing.every(semitones => scale.includes(pitchClass(degree + semitones)))));
}

function tonalInterval(interval: Extract<EarAnswer, number>, descending: boolean, random: () => number, allowedKeys: readonly TonalKey[]): EarExercise {
  const candidates = allowedKeys.flatMap(key =>
    Array.from({ length: 25 - interval }, (_, i) => 54 + i).flatMap(low => {
      const high = low + interval;
      return isInKey(low, key) && isInKey(high, key) ? [{ key, low, high }] : [];
    }));
  const { key, low, high } = choose(candidates, random);
  return { kind: "interval", interval, notes: descending ? [high, low] : [low, high], key };
}

function makeChord(chord: ChordQuality, key: TonalKey | null, root: number, inversion: number): EarExercise {
  return { kind: "chord", chord, root, inversion, notes: chordNotes(root, chord, inversion), key };
}

export function exerciseAnswer(exercise: EarExercise): EarAnswer {
  return exercise.kind === "interval" ? exercise.interval : exercise.chord;
}

export function missedEarExercises(exercises: readonly EarExercise[], results: readonly RoundResult[]): EarExercise[] {
  return exercises.filter((_, index) => {
    const result = results[index];
    return result !== undefined && result.firstSelected !== result.expected;
  });
}

function variantsFor(task: EarExercise): EarExercise[] {
  const keyOptions = task.key ? [task.key, ...keys.filter(key => key.name !== task.key?.name)] : [null];
  return keyOptions.flatMap((key): EarExercise[] => {
    if (task.kind === "interval") {
      const descending = task.notes[0] > task.notes[1];
      return Array.from({ length: 25 - task.interval }, (_, i) => 54 + i).flatMap(low => {
        const high = low + task.interval;
        if (key && (!isInKey(low, key) || !isInKey(high, key))) return [];
        const notes: NotePair = descending ? [high, low] : [low, high];
        return [{ kind: "interval", interval: task.interval, notes, key }];
      });
    }
    const roots = key ? tonalRoots(key, task.chord).map(degree => key.tonic - 12 + degree)
      : Array.from({ length: 17 }, (_, i) => 49 + i);
    return roots.map(root => makeChord(task.chord, key, root, task.inversion));
  });
}

/** At most three new sounds; use only genuinely missed first answers, without changing their result. */
export function makeMistakeTraining(
  exercises: readonly EarExercise[],
  results: readonly RoundResult[],
  random = Math.random,
): EarExercise[] {
  // Ignore the key in the signature: hearing the same notes with a different cadence alone isn't new.
  const signature = (exercise: EarExercise) => exercise.notes.join(",");
  const excluded = new Set(exercises.map(signature));
  const review: EarExercise[] = [];
  for (const task of missedEarExercises(exercises, results)) {
    const alternatives = variantsFor(task).filter(variant => !excluded.has(signature(variant)));
    const sameKey = alternatives.filter(variant => variant.key?.name === task.key?.name);
    const available = sameKey.length ? sameKey : alternatives;
    if (!available.length) continue;
    const variant = choose(available, random);
    review.push(variant);
    excluded.add(signature(variant));
    if (review.length === 3) break;
  }
  return review;
}

export function trainingOptions(settings: EarSettings): readonly EarAnswer[] {
  settings = normalizeEarSettings(settings);
  return settings.subject === "intervals" ? choicesByLevel[settings.level] : chordChoices[settings.level];
}

export function makeEarTraining(settings: EarSettings, random = Math.random): EarExercise[] {
  settings = normalizeEarSettings(settings);
  if (settings.subject === "intervals") {
    return createTraining(random, settings.level).map(({ interval, notes }) =>
      settings.context === "free" ? { kind: "interval", interval, notes, key: null }
        : tonalInterval(interval, notes[0] > notes[1], random, keys));
  }
  const bank = chordChoices[settings.level];
  if (settings.level === "expert") return shuffle(bank, random).map(chord => makeChord(chord, null, 49 + Math.floor(random() * 17), 0));
  const first = shuffle(bank, random);
  const second = shuffle(bank, random);
  if (first.at(-1) === second[0]) second.push(second.shift()!);
  return [...first, ...second].map(chord => {
    const keyCandidates = keys.filter(key => tonalRoots(key, chord).length > 0);
    const key = settings.context === "tonal" ? choose(keyCandidates, random) : null;
    const root = key ? key.tonic - 12 + choose(tonalRoots(key, chord), random) : 49 + Math.floor(random() * 17);
    const inversion = settings.level === "hard" ? Math.floor(random() * chordVoicings[chord].length) : 0;
    return makeChord(chord, key, root, inversion);
  });
}

export function earDemo(settings: EarSettings): EarExercise {
  const key = settings.context === "tonal" ? keys[0] : null;
  if (settings.subject === "chords") return makeChord("major", key, 60, 0);
  return settings.level !== "easy" ? { kind: "interval", interval: 2, notes: [60, 62], key }
    : { kind: "interval", interval: 4, notes: demo, key };
}

export function tonicCadence(key: TonalKey): readonly number[][] {
  const t = key.tonic;
  const third = key.mode === "major" ? 4 : 3;
  return [[t - 12, t + third, t + 7], [t - 7, t, t + 5 + third], [t - 5, t + 2, t + 11], [t - 12, t + third, t + 7]];
}

export function exerciseAudio(exercise: EarExercise, comparison?: EarAnswer): readonly AudioGroup[] {
  const reference: AudioGroup[] = exercise.key ? tonicCadence(exercise.key).map((notes, i) => ({
    notes, at: i * .43, duration: i === 3 ? .49 : .32,
  })) : [];
  const start = reference.length ? 2.05 : 0;
  if (exercise.kind === "interval") {
    const pairs = typeof comparison === "number" ? compareIntervals(exercise, comparison) : [exercise.notes];
    return [...reference, ...pairs.flatMap((pair, index) => pair.map((midi, i) => ({
      notes: [midi], at: start + index * 1.65 + i * .55, duration: .43,
    })))];
  }
  const groups = typeof comparison === "string" ? [
    chordNotes(exercise.root, comparison, exercise.inversion), exercise.notes,
  ] : [exercise.notes];
  return [...reference, ...groups.map((notes, i) => ({ notes, at: start + i * 1.45, duration: 1.02 }))];
}
