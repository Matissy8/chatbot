import { checkRequestedPeriodConditions, validateMusicalPeriod } from "./harmony-validator";
import { readPeriodConditions } from "./period-conditions";
import { DURATION_TICKS, type MusicalPeriodData, type PeriodMeasure, type PeriodNote, type PeriodRequirements, type ValidationIssue, type VoiceName } from "./period-types";

export const HARMONIZATION_VOICES = ["soprano", "alto", "tenor", "bass"] as const;
export const HARMONIZATION_LABELS: Record<VoiceName, string> = {
  soprano: "Soprāns", alto: "Alts", tenor: "Tenors", bass: "Bass",
};
export type StudentScore = Record<VoiceName, string>;

export function encodeVoice(period: MusicalPeriodData, voice: VoiceName) {
  return period.measures.map((bar) => (bar[voice] ?? []).map((note) =>
    (note.isRest ? "R" : note.step + note.accidental + note.octave) +
    "/" + note.duration + (note.tieToNext ? "~" : "")
  ).join(" ")).join("\n");
}

/** Absolute accidentals: e.g. F#4 remains sharp even in a key with no sharps. */
export function parseStudentScore(lines: StudentScore, expectedBars: number): PeriodMeasure[] {
  const measures: PeriodMeasure[] = Array.from({ length: expectedBars }, (_, i) => ({ measureNumber: i + 1 }));
  const tokenPattern = /^(?:([CDEFGAH])([#♯b♭]{0,2})([2-6])|(R))\/(w|h\.?|q\.?|8\.?|16)(~?)$/;
  for (const voice of HARMONIZATION_VOICES) {
    const bars = lines[voice].trim().split(/\r?\n/);
    if (bars.length !== expectedBars) throw new Error(`${HARMONIZATION_LABELS[voice]}: jāievada ${expectedBars} taktis, pa vienai rindā.`);
    bars.forEach((bar, i) => {
      const tokens = bar.trim().split(/\s+/);
      if (tokens.length > 16) throw new Error(`${HARMONIZATION_LABELS[voice]}, ${i + 1}. taktī ievadīts par daudz nošu.`);
      measures[i][voice] = tokens.map((token): PeriodNote => {
        const match = tokenPattern.exec(token);
        const accidental = (match?.[2] ?? "").replaceAll("♯", "#").replaceAll("♭", "b");
        if (!match || !["", "#", "b", "##", "bb"].includes(accidental) || (match[4] && match[6]) ||
            !Object.hasOwn(DURATION_TICKS, match[5])) {
          throw new Error(`${HARMONIZATION_LABELS[voice]}, ${i + 1}. takts: nederīgs pieraksts «${token.slice(0, 40)}».`);
        }
        return {
          step: (match[1] ?? "C") as PeriodNote["step"], accidental: accidental as PeriodNote["accidental"],
          octave: Number(match[3] ?? 4), duration: match[5] as PeriodNote["duration"],
          isRest: Boolean(match[4]), tieToNext: Boolean(match[6]),
        };
      });
    });
  }
  return measures;
}

function sameGivenNote(a: PeriodNote, b: PeriodNote) {
  return a.duration === b.duration && Boolean(a.isRest) === Boolean(b.isRest) &&
    Boolean(a.tieToNext) === Boolean(b.tieToNext) &&
    (a.isRest || (a.step === b.step && a.octave === b.octave && a.accidental === b.accidental));
}

/** Task metadata and the given voice, never the generator's other voices, are authoritative. */
export function reviewStudentHarmonization(given: MusicalPeriodData, requirements: PeriodRequirements, lines: StudentScore) {
  if (given.mode !== "soprano_only" && given.mode !== "bass_only") throw new Error("Vajadzīgs uzdevums ar vienu doto balsi.");
  const anchor = given.mode === "soprano_only" ? "soprano" : "bass";
  const measures = parseStudentScore(lines, given.lengthBars);
  const inputIssues: ValidationIssue[] = [];
  for (const measure of measures) {
    const expected = given.measures.find(m => m.measureNumber === measure.measureNumber)?.[anchor] ?? [];
    const got = measure[anchor] ?? [];
    if (!expected.length || got.length !== expected.length || got.some((note, i) => !sameGivenNote(note, expected[i]))) {
      inputIssues.push({ severity: "error", code: "GIVEN_VOICE_CHANGED", measureNumber: measure.measureNumber,
        voices: [anchor], messageLv: "Dotās balss notis vai ritms atšķiras no uzdevuma." });
    } else if (anchor === "bass") {
      // Preserve functions printed on a given figured bass, not functions from a hidden solution.
      got.forEach((note, i) => {
        note.harmonicFunction = expected[i].harmonicFunction;
        note.figuredBass = expected[i].figuredBass;
      });
    }
  }

  for (const voice of HARMONIZATION_VOICES) {
    const timeline = measures.flatMap(m => (m[voice] ?? []).map(note => ({ note, bar: m.measureNumber })));
    timeline.forEach(({ note, bar }, i) => {
      if (!note.tieToNext) return;
      const next = timeline[i + 1]?.note;
      if (!next || next.isRest || note.step !== next.step || note.octave !== next.octave || note.accidental !== next.accidental) {
        inputIssues.push({ severity: "error", code: "INVALID_TIE", measureNumber: bar, voices: [voice],
          messageLv: "Saitē savienotajām notīm jābūt vienā augstumā un vienādi pierakstītām." });
      }
    });
  }

  const task: PeriodRequirements = { ...requirements, mode: "satb_period", keyNameLv: given.keyNameLv,
    timeSignature: given.timeSignature, lengthBars: given.lengthBars, level: given.level };
  const conditions = readPeriodConditions(task);
  // A single-voice projection cannot prove the cadence. Evaluate the submitted four voices.
  const cadenceType = conditions.final === "half" ? given.cadenceType : conditions.final;
  const period: MusicalPeriodData = { ...given, mode: "satb_period", cadenceType, measures };
  const base = validateMusicalPeriod(period, task);
  const hasRhythmError = base.errors.some(issue => issue.code === "RHYTHM_SUM" || issue.code === "MISSING_VOICE");
  const extra = hasRhythmError ? [] : checkRequestedPeriodConditions(period, task, conditions);
  const errors = [...inputIssues, ...base.errors, ...extra.filter(issue => issue.severity === "error")];
  const warnings = [...base.warnings.filter(issue => issue.code !== "MID_CADENCE_HALF"),
    ...extra.filter(issue => issue.severity === "warning")];
  return { errors, warnings };
}
