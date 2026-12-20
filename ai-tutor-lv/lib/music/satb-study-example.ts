import {
  toMidi,
  type DiatonicStep,
  type MusicalPeriodData,
  type NoteDuration,
  type PeriodMeasure,
  type PeriodNote,
  type PeriodRequirements,
} from "./period-types";

type Voicing = readonly [bass: number, tenor: number, alto: number, soprano: number];
type FunctionLabel = "T" | "T6" | "S" | "D" | "D6/5" | "K6/4" | "D7";
type Event = readonly [duration: NoteDuration, label: FunctionLabel, pitches: Voicing];

const tonic: Voicing = [48, 60, 64, 67];
const period: readonly (readonly Event[])[] = [
  [["w", "T", [48, 55, 60, 64]]],
  [["w", "T6", [52, 55, 60, 67]]],
  [["w", "S", [53, 60, 65, 69]]],
  [["w", "D", [55, 59, 62, 67]]],
  [["w", "T", tonic]],
  [["h", "D6/5", [47, 62, 65, 67]], ["h", "T", tonic]],
  [["w", "S", [53, 57, 60, 69]]],
  [
    ["q", "K6/4", [55, 60, 67, 76]],
    ["q", "D7", [55, 59, 65, 74]],
    ["h", "T", [48, 60, 64, 72]],
  ],
];

const NATURAL_STEPS: Partial<Record<number, DiatonicStep>> = {
  0: "C", 2: "D", 4: "E", 5: "F", 7: "G", 9: "A", 11: "H",
};

function note(pitch: number, duration: NoteDuration): PeriodNote {
  const step = NATURAL_STEPS[pitch % 12];
  if (!step) throw new Error("The C-major example contains a non-natural pitch.");
  return { step, accidental: "", octave: Math.floor(pitch / 12) - 1, duration };
}

export function matchesSatbStudyExample(requirements: PeriodRequirements): boolean {
  return requirements.mode === "satb_period"
    && (requirements.keyNameLv ?? "C-dur") === "C-dur"
    && (requirements.timeSignature ?? "4/4") === "4/4"
    && (requirements.lengthBars ?? 8) === 8
    && (requirements.cadenceType ?? "authentic") === "authentic"
    && (requirements.level ?? "intermediate") === "intermediate"
    && requirements.includeSeventhChords !== false
    && !requirements.customPrompt?.trim();
}

export function createSatbStudyExample(): MusicalPeriodData {
  const measures: PeriodMeasure[] = period.map((events, index) => ({
    measureNumber: index + 1,
    bass: events.map(([duration, harmonicFunction, pitches]) => ({
      ...note(pitches[0], duration),
      harmonicFunction,
      figuredBass: { T: "5/3", T6: "6", S: "5/3", D: "5/3", "D6/5": "6/5", "K6/4": "6/4", D7: "7" }[harmonicFunction],
    })),
    tenor: events.map(([duration, , pitches]) => note(pitches[1], duration)),
    alto: events.map(([duration, , pitches]) => note(pitches[2], duration)),
    soprano: events.map(([duration, , pitches]) => note(pitches[3], duration)),
    ...(index === 3 ? { cadenceLabel: "Puskadence" } : {}),
    ...(index === 7 ? { cadenceLabel: "Pilna autentiskā kadence" } : {}),
  }));

  return {
    title: "C-dur · pārbaudīts SATB paraugs",
    mode: "satb_period",
    keyNameLv: "C-dur",
    vexflowKeySignature: "C",
    timeSignature: "4/4",
    lengthBars: 8,
    cadenceType: "authentic",
    level: "intermediate",
    descriptionLv: "Gatavs mācību paraugs, jo šoreiz neizdevās izveidot jaunu derīgu variantu. 4. taktī ir puskadence uz D, 6. taktī D6/5 atrisinās tonikā, 8. taktī skan K6/4–D7–T.",
    measures,
  };
}

/** Check settings/cadence that the general harmony validator does not require. */
export function matchesSatbStudyResult(data: MusicalPeriodData): boolean {
  if (
    data.keyNameLv !== "C-dur" || data.cadenceType !== "authentic" ||
    data.level !== "intermediate" || data.mode !== "satb_period" ||
    data.timeSignature !== "4/4" || data.lengthBars !== 8
  ) return false;

  const normalize = (label?: string) => (label ?? "").toUpperCase().replace(/[\s/]+/g, "");
  const functions = data.measures.flatMap((measure) => (measure.bass ?? [])
    .filter((pitch) => !pitch.isRest)
    .map((pitch) => normalize(pitch.harmonicFunction))
    .filter(Boolean));
  const ending = functions.filter((label, index) => label !== functions[index - 1]).slice(-3);
  const midBass = data.measures[3]?.bass?.filter((pitch) => !pitch.isRest).at(-1);
  const finalSoprano = data.measures.at(-1)?.soprano?.filter((pitch) => !pitch.isRest).at(-1);
  return functions.some((label) => ["D65", "D43", "D42", "D2"].includes(label))
    && ending[0] === "K64" && ending[1] === "D7" && ["T", "T53"].includes(ending[2])
    && !!midBass && toMidi(midBass) % 12 === 7 && ["D", "D53"].includes(normalize(midBass.harmonicFunction))
    && !!finalSoprano && toMidi(finalSoprano) % 12 === 0;
}
