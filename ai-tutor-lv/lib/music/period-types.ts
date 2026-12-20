export type PeriodStage = 1 | 2 | 3 | 4;

export type PeriodMode = "soprano_only" | "bass_only" | "satb_period";

export type DiatonicStep = "C" | "D" | "E" | "F" | "G" | "A" | "H";

export type AccidentalCode = "" | "#" | "b" | "##" | "bb" | "n";

export type NoteDuration = "w" | "h." | "h" | "q." | "q" | "8." | "8" | "16";

export type TimeSignature = "2/4" | "3/4" | "4/4" | "3/8" | "6/8";

export type CadenceType = "authentic" | "plagal" | "deceptive";

export type MusicLevel = "elementary" | "intermediate" | "high_school";

export type VoiceName = "soprano" | "alto" | "tenor" | "bass";

export interface PeriodNote {
  step: DiatonicStep;
  accidental: "" | "#" | "b" | "##" | "bb";
  octave: number;
  duration: NoteDuration;
  isRest?: boolean;
  tieToNext?: boolean;
  harmonicFunction?: string;
  figuredBass?: string;
}

export interface PeriodMeasure {
  measureNumber: number;
  soprano?: PeriodNote[];
  alto?: PeriodNote[];
  tenor?: PeriodNote[];
  bass?: PeriodNote[];
  cadenceLabel?: string;
}

export interface MusicalPeriodData {
  title: string;
  mode: PeriodMode;
  keyNameLv: string;
  vexflowKeySignature: string;
  timeSignature: TimeSignature;
  lengthBars: 8 | 16;
  cadenceType: CadenceType;
  level: MusicLevel;
  descriptionLv: string;
  generationStage?: PeriodStage;
  measures: PeriodMeasure[];
}

export interface PeriodRequirements {
  mode: PeriodMode;
  generationStage?: PeriodStage;
  keyNameLv?: string;
  timeSignature?: TimeSignature;
  lengthBars?: 8 | 16;
  cadenceType?: CadenceType;
  level?: MusicLevel;
  includeSeventhChords?: boolean;
  customPrompt?: string;
}

export interface ValidationIssue {
  severity: "error" | "warning";
  code: string;
  measureNumber: number;
  beat?: number;
  voices?: VoiceName[];
  messageLv: string;
}

export interface ValidationReport {
  isValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  checkedMeasures: number;
}

export const DURATION_TICKS: Record<NoteDuration, number> = {
  w: 16,
  "h.": 12,
  h: 8,
  "q.": 6,
  q: 4,
  "8.": 3,
  "8": 2,
  "16": 1,
};

export const TIME_SIGNATURE_TICKS: Record<TimeSignature, number> = {
  "2/4": 8,
  "3/4": 12,
  "4/4": 16,
  "3/8": 6,
  "6/8": 12,
};

export function periodDurationToVexFlow(
  duration: NoteDuration,
  isRest = false
): { baseDuration: "w" | "h" | "q" | "8" | "16"; vexDuration: string; dotted: boolean } {
  const dotted = duration.endsWith(".");
  const base = duration.replace(".", "") as "w" | "h" | "q" | "8" | "16";
  return {
    baseDuration: base,
    vexDuration: isRest ? `${base}r` : base,
    dotted,
  };
}

const DIATONIC_ORDER: Record<DiatonicStep, number> = {
  C: 0,
  D: 1,
  E: 2,
  F: 3,
  G: 4,
  A: 5,
  H: 6,
};

const BASE_SEMITONES: Record<DiatonicStep, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  H: 11,
};

const ACCIDENTAL_OFFSET: Record<"" | "#" | "b" | "##" | "bb", number> = {
  "": 0,
  "#": 1,
  b: -1,
  "##": 2,
  bb: -2,
};

const PERIOD_KEYS = [
  ["C-dur", "C", 0], ["a-moll", "Am", 0],
  ["G-dur", "G", 1], ["e-moll", "Em", 1], ["F-dur", "F", -1], ["d-moll", "Dm", -1],
  ["D-dur", "D", 2], ["h-moll", "Bm", 2], ["B-dur", "Bb", -2], ["g-moll", "Gm", -2],
  ["A-dur", "A", 3], ["fis-moll", "F#m", 3], ["Es-dur", "Eb", -3], ["c-moll", "Cm", -3],
  ["E-dur", "E", 4], ["cis-moll", "C#m", 4], ["As-dur", "Ab", -4], ["f-moll", "Fm", -4],
  ["H-dur", "B", 5], ["gis-moll", "G#m", 5], ["Des-dur", "Db", -5], ["b-moll", "Bbm", -5],
  ["Fis-dur", "F#", 6], ["dis-moll", "D#m", 6], ["Ges-dur", "Gb", -6], ["es-moll", "Ebm", -6],
  ["Cis-dur", "C#", 7], ["ais-moll", "A#m", 7], ["Ces-dur", "Cb", -7], ["as-moll", "Abm", -7],
] as const;

export const PERIOD_KEY_OPTIONS = PERIOD_KEYS.map(([name]) => name);

const sharps: DiatonicStep[] = ["F", "C", "G", "D", "A", "E", "H"];
const flats: DiatonicStep[] = ["H", "E", "A", "D", "G", "C", "F"];
export const KEY_SIGNATURE_ACCIDENTALS: Record<
  string, Partial<Record<DiatonicStep, "#" | "b">>
> = Object.fromEntries(PERIOD_KEYS.map(([, key, count]) => [
  key,
  Object.fromEntries((count < 0 ? flats : sharps).slice(0, Math.abs(count)).map(
    step => [step, count < 0 ? "b" : "#"]
  )),
]));

const LV_KEY_TO_VEXFLOW: Record<string, string> = Object.fromEntries(
  PERIOD_KEYS.map(([name, key]) => [name, key])
);

export function mapLatvianKeyToVexFlow(
  keyNameLv: string,
  fallbackVexFlowKey = "C"
): string {
  const normalized = keyNameLv.trim();
  if (LV_KEY_TO_VEXFLOW[normalized]) {
    return LV_KEY_TO_VEXFLOW[normalized];
  }
  const lower = normalized.toLowerCase();
  for (const [lv, vf] of Object.entries(LV_KEY_TO_VEXFLOW)) {
    if (lv.toLowerCase() === lower) return vf;
  }
  if (KEY_SIGNATURE_ACCIDENTALS[fallbackVexFlowKey]) {
    return fallbackVexFlowKey;
  }
  return "C";
}

export function toMidi(
  note: Pick<PeriodNote, "step" | "accidental" | "octave">
): number {
  return (
    (note.octave + 1) * 12 +
    BASE_SEMITONES[note.step] +
    ACCIDENTAL_OFFSET[note.accidental]
  );
}

export function toDiatonicIndex(
  note: Pick<PeriodNote, "step" | "octave">
): number {
  return note.octave * 7 + DIATONIC_ORDER[note.step];
}

export function formatLatvianNoteName(
  note: Pick<PeriodNote, "step" | "accidental" | "octave">
): string {
  if (note.step === "H" && note.accidental === "b") return `B${note.octave}`;
  if (note.step === "H" && note.accidental === "bb") return `Hes${note.octave}`;
  if (note.step === "E" && note.accidental === "b") return `Es${note.octave}`;
  if (note.step === "A" && note.accidental === "b") return `As${note.octave}`;

  const suffixMap: Record<"" | "#" | "b" | "##" | "bb", string> = {
    "": "",
    "#": "is",
    b: "es",
    "##": "isis",
    bb: "eses",
  };
  return `${note.step}${suffixMap[note.accidental]}${note.octave}`;
}

export function toVexFlowKey(step: DiatonicStep, octave: number): string {
  const vfStep = step === "H" ? "b" : step.toLowerCase();
  return `${vfStep}/${octave}`;
}

export function resolveMeasureAccidentals(
  notes: PeriodNote[],
  vexflowKeySignature: string
): Array<AccidentalCode> {
  const keyAcc = KEY_SIGNATURE_ACCIDENTALS[vexflowKeySignature] ?? {};
  const activeBarState = new Map<string, "" | "#" | "b" | "##" | "bb">();

  return notes.map((note) => {
    if (note.isRest) return "";
    const pitchKey = `${note.step}_${note.octave}`;
    const defaultFromKey = keyAcc[note.step] ?? "";
    const previousInBar = activeBarState.has(pitchKey)
      ? activeBarState.get(pitchKey)!
      : defaultFromKey;

    if (note.accidental === previousInBar) {
      return "";
    }

    activeBarState.set(pitchKey, note.accidental);
    if (note.accidental === "") {
      return "n";
    }
    return note.accidental;
  });
}

export function getScaleTonicPitchClass(vexflowKeySignature: string): {
  tonicPc: number;
  isMinor: boolean;
} {
  const isMinor = vexflowKeySignature.endsWith("m");
  const rootStr = isMinor
    ? vexflowKeySignature.slice(0, -1)
    : vexflowKeySignature;

  const map: Record<string, number> = {
    C: 0,
    Cb: 11,
    "C#": 1,
    Db: 1,
    D: 2,
    "D#": 3,
    Eb: 3,
    E: 4,
    F: 5,
    "F#": 6,
    Gb: 6,
    G: 7,
    "G#": 8,
    Ab: 8,
    A: 9,
    "A#": 10,
    Bb: 10,
    B: 11,
  };

  return { tonicPc: map[rootStr] ?? 0, isMinor };
}
