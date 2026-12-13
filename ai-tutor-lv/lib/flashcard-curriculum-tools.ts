// Original Maestro questions. Stable IDs identify the exercise, not its position in a deck.
// Musical spelling is kept separate from sounding pitch. H = natural B and B = B flat
// in the alphabetic notation used here. TS source is the catalog; no runtime generation by AI.
export type CurriculumCard = {
  id: `curr-${string}`;
  category: string;
  term: string;
  definition: string;
  example: string;
};

type Row = readonly [id: string, term: string, definition: string, example: string];
export const card = (category: string, id: string, term: string, definition: string, example: string): CurriculumCard =>
  ({ id: `curr-${id}`, category, term, definition, example });
export const textCards = (category: string, rows: readonly Row[]): CurriculumCard[] => rows.map((row) => card(category, ...row));

export type Pitch = { letter: number; accidental: number };
export const letterNames = ["C", "D", "E", "F", "G", "A", "H"] as const;
export const solfege = ["do", "re", "mi", "fa", "sol", "la", "si"] as const;
const natural = [0, 2, 4, 5, 7, 9, 11] as const;
export const key = (letter: string, accidental = 0): Pitch => ({ letter: letterNames.indexOf(letter as (typeof letterNames)[number]), accidental });
export const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
const naturalAt = (writtenIndex: number) => natural[mod(writtenIndex, 7)] + 12 * Math.floor(writtenIndex / 7);
const basePitch = ({ letter, accidental }: Pitch) => natural[letter] + accidental;
export function display({ letter, accidental }: Pitch): string {
  const name = letterNames[letter];
  if (!accidental) return name;
  if (accidental === 1) return `${name}is`;
  if (accidental === -1) return ({ E: "Es", A: "As", H: "B" } as Record<string, string>)[name] ?? `${name}es`;
  return name + (accidental > 0 ? "♯" : "♭").repeat(Math.abs(accidental));
}
export const pid = ({letter, accidental}: Pitch) => letterNames[letter].toLowerCase() + (accidental < 0 ? "f".repeat(-accidental) : "s".repeat(accidental));
export function spell(root: Pitch, diatonicSteps: number, semitones: number): Pitch {
  const targetIndex = root.letter + diatonicSteps;
  return { letter: mod(targetIndex, 7), accidental: basePitch(root) + semitones - naturalAt(targetIndex) };
}
export const displayRun = (notes: readonly Pitch[]) => notes.map(display).join("–");
