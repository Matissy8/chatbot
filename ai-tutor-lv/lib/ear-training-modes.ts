import {
  choicesByLevel, compareIntervals, createTraining, demo, type EarAnswer, type EarTrainingLevel,
  type Interval, type NotePair, type AudioGroup, type RoundResult,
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

export type ChordQuality = keyof typeof chordVoicings;
export type EarSubject = "intervals" | "chords";
export type EarContext = "free" | "tonal";
export type EarSettings = { context: EarContext; tonal?: TonalFilter } & (
  | { subject: "intervals"; level: EarTrainingLevel }
  | { subject: "chords"; level: "easy" | "hard" | "expert" }
);
export type TonalFilter = { max: number; sign: "both" | "sharp" | "flat"; mode: "both" | "major" | "minor"; keyId?: string };
export const defaultTonalFilter: TonalFilter = { max: 7, sign: "both", mode: "both" };
export const randomTonalSample = () => Math.random();
export type TonalKey = { tonic: number; name: string; english: string; russian: string; mode: "major" | "minor"; signature: number; id: string };
export type EarExercise =
  | { kind: "interval"; interval: Extract<EarAnswer, number>; notes: NotePair; key: TonalKey | null }
  | { kind: "chord"; chord: ChordQuality; root: number; inversion: number; notes: readonly number[]; key: TonalKey | null };

const bySignature = [
  ["Cb", "Ab", 59, 56], ["Gb", "Eb", 66, 63], ["Db", "Bb", 61, 58],
  ["Ab", "F", 68, 65], ["Eb", "C", 63, 60], ["Bb", "G", 58, 67], ["F", "D", 65, 62],
  ["C", "A", 60, 57],
  ["G", "E", 67, 64], ["D", "B", 62, 59], ["A", "F#", 69, 66],
  ["E", "C#", 64, 61], ["B", "G#", 59, 68], ["F#", "D#", 66, 63], ["C#", "A#", 61, 58],
] as const;
const lvNotes: Record<string, string> = { Cb: "Ces", Gb: "Ges", Db: "Des", Ab: "As", Eb: "Es", Bb: "B", B: "H",
  "F#": "Fis", "C#": "Cis", "G#": "Gis", "D#": "Dis", "A#": "Ais" };
const ruNotes: Record<string, string> = { C: "до", D: "ре", E: "ми", F: "фа", G: "соль", A: "ля", B: "си" };
const keys: readonly TonalKey[] = bySignature.flatMap(([major, minor, m, n], i) =>
  ([["major", major, m], ["minor", minor, n]] as const).map(([mode, note, tonic]) => {
    const lv = lvNotes[note] ?? note;
    const ruSuffix = note.endsWith("b") ? "-бемоль" : note.endsWith("#") ? "-диез" : "";
    const id = mode + ":" + note;
    return { tonic, mode, signature: i - 7, id, name: mode === "major" ? lv + "-dur" : lv.toLowerCase() + "-moll",
      english: note.replace("b", "♭").replace("#", "♯") + " " + mode,
      russian: ruNotes[note[0]] + ruSuffix + (mode === "major" ? " мажор" : " минор") };
  }));

export function tonalKeyPool(filter: TonalFilter = defaultTonalFilter): TonalKey[] {
  return keys.filter(key => Math.abs(key.signature) <= filter.max
    && (filter.sign === "both" || (filter.sign === "sharp" ? key.signature >= 0 : key.signature <= 0))
    && (filter.mode === "both" || key.mode === filter.mode));
}

export function degreeOfPitch(note: number, key: TonalKey): number {
  return scaleOf(key).indexOf(pitchClass(note - key.tonic)) + 1;
}

export function exerciseDegrees(task: EarExercise): number[] {
  if (!task.key) return [];
  return (task.kind === "interval" ? task.notes : [task.root]).map(note => degreeOfPitch(note, task.key!));
}
const majorScale = [0, 2, 4, 5, 7, 9, 11];
const naturalMinor = [0, 2, 3, 5, 7, 8, 10];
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

/**
 * Per-interval chromatic draws in the open training session. The draw refers to
 * the lower pitch, not the first note heard, so changing direction cannot
 * repeat a transposition before its twelve-note cycle is exhausted.
 */
export function createAtonalIntervalTranspositions(random = Math.random) {
  type Deck = { remaining: number[]; last?: number };
  const decks = new Map<Interval, Deck>();
  return (interval: Interval): number => {
    const deck: Deck = decks.get(interval) ?? { remaining: [] };
    if (!deck.remaining.length) {
      // F♯3 through F4 covers each pitch class once; a major tenth tops out at A5.
      deck.remaining = shuffle(Array.from({ length: 12 }, (_, slot) => 54 + slot), random);
      if (deck.remaining[0] === deck.last) {
        const swap = 1 + Math.floor(random() * 11);
        [deck.remaining[0], deck.remaining[swap]] = [deck.remaining[swap], deck.remaining[0]];
      }
      decks.set(interval, deck);
    }
    const lower = deck.remaining.shift()!;
    deck.last = lower;
    return lower;
  };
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
  const scale = scaleOf(key);
  return scale.filter(degree => chordVoicings[quality].every(semitones => scale.includes(pitchClass(degree + semitones))));
}

function tonalPairs(interval: number, key: TonalKey, descending: boolean): NotePair[] {
  return Array.from({ length: 41 - interval }, (_, i) => 46 + i).flatMap(low => {
    const high = low + interval;
    return isInKey(low, key) && isInKey(high, key) ? [descending ? [high, low] : [low, high]] : [];
  });
}

/**
 * Per-written-key and per-interval cycle of eligible lower pitch classes.
 * The same two degrees count as one transposition even if the melody reverses
 * direction or the octave changes. A singleton cycle necessarily repeats.
 */
export function createTonalIntervalTranspositions(random = Math.random) {
  type Deck = { remaining: number[]; last?: number };
  const decks = new Map<string, Deck>();
  return (key: TonalKey, interval: Interval, descending: boolean): NotePair | undefined => {
    const pairs = tonalPairs(interval, key, descending);
    if (!pairs.length) return undefined;
    const groups = new Map<number, NotePair[]>();
    for (const pair of pairs) {
      const pc = pitchClass(Math.min(...pair) - key.tonic);
      const group = groups.get(pc);
      if (group) group.push(pair);
      else groups.set(pc, [pair]);
    }
    const id = key.id + ":" + interval;
    const deck: Deck = decks.get(id) ?? { remaining: [] };
    if (!deck.remaining.length) {
      deck.remaining = shuffle([...groups.keys()], random);
      if (deck.remaining.length > 1 && deck.remaining[0] === deck.last) {
        const swap = 1 + Math.floor(random() * (deck.remaining.length - 1));
        [deck.remaining[0], deck.remaining[swap]] = [deck.remaining[swap], deck.remaining[0]];
      }
      decks.set(id, deck);
    }
    const lowerClass = deck.remaining.shift()!;
    deck.last = lowerClass;
    return choose(groups.get(lowerClass)!, random);
  };
}

function selectedTonalKey(settings: EarSettings, random: () => number) {
  const keys = tonalKeyPool(settings.tonal);
  return keys.find(key => key.id === settings.tonal?.keyId) ?? choose(keys, random);
}

/** Ordinary chord rounds draw by root (never by inversion bass). */
export function createChordRootTranspositions(random = Math.random) {
  type Deck = { remaining: number[]; last?: number };
  const decks = new Map<string, Deck>();
  return (quality: ChordQuality, key: TonalKey | null): number | undefined => {
    const roots = key
      ? tonalRoots(key, quality).map(degree => key.tonic - 12 + degree)
      : Array.from({ length: 12 }, (_, slot) => 49 + slot);
    if (!roots.length) return undefined;
    const id = (key ? key.id : "free") + ":" + quality;
    const deck: Deck = decks.get(id) ?? { remaining: [] };
    if (!deck.remaining.length) {
      deck.remaining = shuffle(roots, random);
      if (deck.remaining.length > 1 && deck.remaining[0] === deck.last) {
        const swap = 1 + Math.floor(random() * (deck.remaining.length - 1));
        [deck.remaining[0], deck.remaining[swap]] = [deck.remaining[swap], deck.remaining[0]];
      }
      decks.set(id, deck);
    }
    const root = deck.remaining.shift()!;
    deck.last = root;
    return root;
  };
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
  const key = task.key;
  if (task.kind === "interval") {
    const descending = task.notes[0] > task.notes[1];
    const variants: NotePair[] = key ? tonalPairs(task.interval, key, descending) :
      Array.from({ length: 25 - task.interval }, (_, i) => descending ? [54 + i + task.interval, 54 + i] : [54 + i, 54 + i + task.interval]);
    return variants.map(notes => ({ ...task, notes }));
  }
  const roots = key ? [-12, 0, 12].flatMap(octave => tonalRoots(key, task.chord).map(degree => key.tonic + octave + degree)) :
    Array.from({ length: 17 }, (_, i) => 49 + i);
  return roots.map(root => makeChord(task.chord, key, root, task.inversion));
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

export function trainingOptions(settings: EarSettings, key?: TonalKey | null): readonly EarAnswer[] {
  if (settings.subject === "intervals") return choicesByLevel[settings.level].filter(size => !key || tonalPairs(size, key, false).length > 0);
  return chordChoices[settings.level].filter(chord => !key || tonalRoots(key, chord).length > 0);
}

/** Use every available identity before repeating; only requested items draw pitch decks. */
function extendSequence<T>(ordered: T[], length: number, identity: (item: T) => EarAnswer, random: () => number): T[] {
  if (!ordered.length) return [];
  const selected = ordered.slice(0, length);
  while (selected.length < length) {
    const block = shuffle(ordered, random);
    if (block.length > 1 && identity(block[0]) === identity(selected.at(-1)!)) {
      const swap = 1 + Math.floor(random() * (block.length - 1));
      [block[0], block[swap]] = [block[swap], block[0]];
    }
    selected.push(...block.slice(0, length - selected.length));
  }
  return selected;
}

export function makeEarTraining(
  settings: EarSettings,
  random = Math.random,
  nextLower = createAtonalIntervalTranspositions(random),
  nextTonalPair = createTonalIntervalTranspositions(random),
  nextChordRoot = createChordRootTranspositions(random),
  sequenceLength?: 3 | 5 | 10,
): EarExercise[] {
  const key = settings.context === "tonal" ? selectedTonalKey(settings, random) : null;
  if (settings.subject === "intervals") {
    const training = createTraining(random, settings.level);
    const eligible = sequenceLength && key ? training.filter(task => tonalPairs(task.interval, key, false).length) : training;
    const plan = sequenceLength ? extendSequence(eligible, sequenceLength, task => task.interval, random) : training;
    return plan.flatMap(({ interval, notes }): EarExercise[] => {
      if (!key) {
        const lower = nextLower(interval);
        const upper = lower + interval;
        return [{ kind: "interval", interval, notes: notes[0] > notes[1] ? [upper, lower] : [lower, upper], key: null }];
      }
      const pair = nextTonalPair(key, interval, notes[0] > notes[1]);
      return pair ? [{ kind: "interval", interval, notes: pair, key }] : [];
    });
  }
  const bank = chordChoices[settings.level].filter(chord => !key || tonalRoots(key, chord).length > 0);
  if (sequenceLength) return extendSequence(shuffle(bank, random), sequenceLength, chord => chord, random).map(chord => {
    const inversion = settings.level === "hard" ? Math.floor(random() * chordVoicings[chord].length) : 0;
    return makeChord(chord, key, nextChordRoot(chord, key)!, inversion);
  });
  if (settings.level === "expert") return shuffle(bank, random).map(chord => makeChord(chord, key, nextChordRoot(chord, key)!, 0));
  const first = shuffle(bank, random);
  const second = shuffle(bank, random);
  if (first.at(-1) === second[0]) second.push(second.shift()!);
  return [...first, ...second].map(chord => {
    const root = nextChordRoot(chord, key)!;
    const inversion = settings.level === "hard" ? Math.floor(random() * chordVoicings[chord].length) : 0;
    return makeChord(chord, key, root, inversion);
  });
}

export function earDemo(settings: EarSettings, random = () => .5): EarExercise {
  const key = settings.context === "tonal" ? selectedTonalKey(settings, random) : null;
  if (key) {
    if (settings.subject === "chords") return makeChord(key.mode, key, key.tonic, 0);
    return { kind: "interval", interval: key.mode === "major" ? 4 : 3, notes: [key.tonic, key.tonic + (key.mode === "major" ? 4 : 3)], key };
  }
  if (settings.subject === "chords") return makeChord("major", null, 60, 0);
  return settings.level !== "easy" ? { kind: "interval", interval: 2, notes: [60, 62], key: null }
    : { kind: "interval", interval: 4, notes: demo, key: null };
}

export function tonicCadence(key: TonalKey): readonly number[][] {
  const t = key.tonic;
  const third = key.mode === "major" ? 4 : 3;
  return [[t - 12, t + third, t + 7], [t - 7, t, t + 5 + third],
    [t - 5, t + 2, t + 7 + third], [t - 12, t + third, t + 7]];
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
