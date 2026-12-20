import type { AudioGroup, EarAnswer } from "./ear-training";
import { parseIntervalAnswer } from "./ear-training-answers";
import { exerciseAnswer, exerciseAudio, type ChordQuality, type EarExercise, type EarSubject } from "./ear-training-modes";

export type SequenceLength = 3 | 5 | 10;
export const sequenceLengths = [3, 5, 10] as const;
export type ChordNames = Readonly<Record<string, Readonly<Record<ChordQuality, string>>>>;

export function earSequenceAudio(tasks: readonly EarExercise[]): AudioGroup[] {
  let at = 0;
  return tasks.flatMap((task, index) => {
    const groups = exerciseAudio(task);
    const sliced = index > 0 && task.key ? groups.slice(4) : groups;
    const offset = index > 0 && task.key ? sliced[0]?.at ?? 0 : 0;
    const translated = sliced.map(group => ({ ...group, at: at + group.at - offset }));
    const last = translated.at(-1);
    if (last) at = last.at + last.duration + .6;
    return translated;
  });
}

const chordSymbols: Readonly<Record<string, ChordQuality>> = {
  maj: "major", min: "minor", dim: "diminished", aug: "augmented",
  "7": "dominant7", maj7: "major7", M7: "major7", m7: "minor7",
  M53: "major", m53: "minor", pm53: "diminished", pl53: "augmented",
  mM7: "dominant7", lM7: "major7", mm7: "minor7", lm7: "minorMajor7",
  "m(maj7)": "minorMajor7", aug7: "augmentedMinor7", "aug(maj7)": "augmentedMajor7",
  m7b5: "halfDiminished7", "ø7": "halfDiminished7", dim7: "diminished7", "°7": "diminished7",
};

const normalizedName = (input: string) => input.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim().replace(/\s*\+\s*/gu, " + ").replace(/\s+/gu, " ");

export function parseChordAnswer(input: string, names: ChordNames): ChordQuality | undefined {
  const symbol = input.trim().replace(/\s+/gu, "").replace("♭", "b");
  if (Object.hasOwn(chordSymbols, symbol)) return chordSymbols[symbol];
  const query = normalizedName(input);
  const hits = new Set<ChordQuality>();
  for (const locale of Object.values(names)) {
    for (const [quality, name] of Object.entries(locale) as [ChordQuality, string][]) {
      if (query === normalizedName(name)) hits.add(quality);
    }
  }
  return hits.size === 1 ? [...hits][0] : undefined;
}

export function splitEarSequence(input: string): string[] {
  // Outer whitespace and whitespace around explicit semicolons are formatting;
  // an internal blank slot or a mismatched numbered answer must not shift grading.
  const entries = input.trim().replace(/\r\n?/gu, "\n").split(/\s*;\s*|\n/gu);
  return entries.map((entry, index) => {
    const trimmed = entry.trim();
    const numbered = /^(\d+)[.)](?:\s+(.*))?$/u.exec(trimmed);
    return !numbered ? trimmed : Number(numbered[1]) === index + 1 ? (numbered[2] ?? "").trim() : "";
  });
}

export type EarSequenceMark = { raw: string; expected: EarAnswer; correct: boolean };

export function gradeEarSequence(
  tasks: readonly EarExercise[], input: string, subject: EarSubject, names: ChordNames,
): EarSequenceMark[] | null {
  const rows = splitEarSequence(input);
  if (rows.length !== tasks.length || rows.some(entry => !entry)) return null;
  return tasks.map((task, index) => {
    const raw = rows[index];
    const expected = exerciseAnswer(task);
    const given = subject === "intervals" ? parseIntervalAnswer(raw) : parseChordAnswer(raw, names);
    return { raw, expected, correct: given === expected };
  });
}
