import { containsPhrygianTetrachord, PHRASE_ENDING_DESCRIPTION, readPeriodConditions } from "./period-conditions";
import {
  DURATION_TICKS,
  TIME_SIGNATURE_TICKS,
  formatLatvianNoteName,
  getScaleTonicPitchClass,
  mapLatvianKeyToVexFlow,
  toDiatonicIndex,
  toMidi,
  type MusicalPeriodData,
  type PeriodNote,
  type PeriodRequirements,
  type ValidationIssue,
  type ValidationReport,
  type VoiceName,
} from "./period-types";

const VOICE_RANGES: Record<VoiceName, { min: number; max: number; label: string }> = {
  soprano: { min: 60, max: 81, label: "Soprāns (C4–A5)" },
  alto: { min: 53, max: 76, label: "Alts (F3–E5)" },
  tenor: { min: 48, max: 69, label: "Tenors (C3–A4)" },
  bass: { min: 40, max: 64, label: "Bass (E2–E4)" },
};

interface TimedVoiceEvent {
  measureNumber: number;
  note: PeriodNote;
  midi: number;
}

function buildTimeline(
  measures: MusicalPeriodData["measures"],
  voice: VoiceName
): TimedVoiceEvent[] {
  const events: TimedVoiceEvent[] = [];
  for (const m of measures) {
    for (const note of m[voice] ?? []) {
      const dur = DURATION_TICKS[note.duration] ?? 0;
      if (!note.isRest && dur > 0) {
        events.push({
          measureNumber: m.measureNumber,
          note,
          midi: toMidi(note),
        });
      }
    }
  }
  return events;
}

interface VerticalSlice {
  measureNumber: number;
  tick: number;
  soprano?: PeriodNote;
  alto?: PeriodNote;
  tenor?: PeriodNote;
  bass?: PeriodNote;
}

function dominantSeventhBassInterval(harmonicFunction: string): number | undefined {
  switch (harmonicFunction.toUpperCase().replace(/[\s/]+/g, "")) {
    case "D7": return 7;
    case "D65": return 11;
    case "D43": return 2;
    case "D42":
    case "D2": return 5;
    default: return undefined;
  }
}

function getFunctionPitchClasses(
  harmonicFunction: string,
  tonicPc: number,
  isMinor: boolean
): { allowed: Set<number>; requiredBass?: number } {
  const scale = isMinor
    ? [0, 2, 3, 5, 7, 8, 11]
    : [0, 2, 4, 5, 7, 9, 11];
  const [I, II, III, IV, V, VI, VII] = scale.map((step) =>
    (tonicPc + step) % 12
  );

  const normalized = harmonicFunction.toUpperCase().replace(/\s+/g, "");
  if (normalized === "♭VII" || normalized === "BVII") {
    const bVII = (tonicPc + 10) % 12;
    return { allowed: new Set([bVII, II, IV]), requiredBass: bVII };
  }
  if (normalized === "♭VI" || normalized === "BVI") {
    const bVI = (tonicPc + 8) % 12;
    return { allowed: new Set([bVI, I, (tonicPc + 3) % 12]), requiredBass: bVI };
  }
  if (/^VI(?:5\/3|53)?$/.test(normalized)) {
    return { allowed: new Set([VI, I, III]), requiredBass: VI };
  }
  if (/^(?:IV|S)(?:5\/3|53)?$/.test(normalized)) {
    return { allowed: new Set([IV, VI, I]), requiredBass: IV };
  }
  if (normalized === "DD" || normalized === "DD7") {
    const raisedFourth = (tonicPc + 6) % 12;
    const raisedSixth = (tonicPc + 9) % 12;
    return {
      allowed: new Set(normalized === "DD7" ? [II, raisedFourth, raisedSixth, I] : [II, raisedFourth, raisedSixth]),
      requiredBass: II,
    };
  }
  if (normalized === "II6") return { allowed: new Set([II, IV, VI]), requiredBass: IV };
  if (/^II6\/?5$/.test(normalized)) return { allowed: new Set([II, IV, VI, I]), requiredBass: IV };
  if (normalized.startsWith("K")) {
    return { allowed: new Set([I, III, V]), requiredBass: V };
  }
  const dominantSeventhBass = dominantSeventhBassInterval(normalized);
  if (dominantSeventhBass !== undefined) {
    return {
      allowed: new Set([V, VII, II, IV]),
      requiredBass: (tonicPc + dominantSeventhBass) % 12,
    };
  }
  if (normalized.startsWith("VII7")) {
    return { allowed: new Set([VII, II, IV, VI]) };
  }
  if (normalized.startsWith("D")) {
    let requiredBass: number | undefined;
    if (normalized === "D" || normalized === "V") requiredBass = V;
    if (normalized === "D6" || normalized === "V6") requiredBass = VII;
    if (normalized === "D64" || normalized === "D6/4" || normalized === "V64") requiredBass = II;
    return { allowed: new Set([V, VII, II]), requiredBass };
  }
  if (normalized.startsWith("S")) {
    let requiredBass: number | undefined;
    if (normalized === "S" || normalized === "IV") requiredBass = IV;
    if (normalized === "S6" || normalized === "IV6") requiredBass = VI;
    if (normalized === "S64" || normalized === "S6/4") requiredBass = I;
    return { allowed: new Set([IV, VI, I]), requiredBass };
  }
  if (normalized.startsWith("T") || normalized.startsWith("I")) {
    let requiredBass: number | undefined;
    if (normalized === "T" || normalized === "I") requiredBass = I;
    if (normalized === "T6" || normalized === "I6") requiredBass = III;
    if (normalized === "T64" || normalized === "T6/4") requiredBass = V;
    return { allowed: new Set([I, III, V]), requiredBass };
  }
  return { allowed: new Set([I, II, III, IV, V, VI, VII]) };
}

function extractVerticalSlices(data: MusicalPeriodData): VerticalSlice[] {
  const slices: VerticalSlice[] = [];
  const ticksPerMeasure = TIME_SIGNATURE_TICKS[data.timeSignature];

  for (const m of data.measures) {
    const mapVoice = (voice: VoiceName) => {
      const result: Array<{ start: number; end: number; note: PeriodNote }> = [];
      let cursor = 0;
      for (const n of m[voice] ?? []) {
        const len = DURATION_TICKS[n.duration] ?? 0;
        if (len > 0) {
          result.push({ start: cursor, end: cursor + len, note: n });
        }
        cursor += len;
      }
      return result;
    };

    const sArr = mapVoice("soprano");
    const aArr = mapVoice("alto");
    const tArr = mapVoice("tenor");
    const bArr = mapVoice("bass");

    const boundaries = new Set<number>();
    for (const ev of [...sArr, ...aArr, ...tArr, ...bArr]) {
      if (ev.start < ticksPerMeasure) boundaries.add(ev.start);
    }

    const sortedTicks = Array.from(boundaries).sort((x, y) => x - y);
    for (const tick of sortedTicks) {
      const atTick = (arr: typeof sArr) =>
        arr.find((e) => !e.note.isRest && e.start <= tick && e.end > tick)?.note;

      slices.push({
        measureNumber: m.measureNumber,
        tick,
        soprano: atTick(sArr),
        alto: atTick(aArr),
        tenor: atTick(tArr),
        bass: atTick(bArr),
      });
    }
  }

  return slices;
}

function checkMelodicLine(
  voice: VoiceName,
  events: TimedVoiceEvent[],
  issues: ValidationIssue[]
) {
  for (let i = 0; i < events.length; i++) {
    const curr = events[i];
    const range = VOICE_RANGES[voice];
    if (curr.midi < range.min || curr.midi > range.max) {
      issues.push({
        severity: "error",
        code: "VOICE_RANGE",
        measureNumber: curr.measureNumber,
        voices: [voice],
        messageLv: `${curr.measureNumber}. takts (${range.label}): nots ${formatLatvianNoteName(curr.note)} atrodas ārpus balss diapazona.`,
      });
    }

    if (i === 0) continue;
    const prev = events[i - 1];
    if (prev.note.tieToNext) continue;

    const semitones = Math.abs(curr.midi - prev.midi);
    const diatonicDiff = Math.abs(
      toDiatonicIndex(curr.note) - toDiatonicIndex(prev.note)
    );

    if (diatonicDiff === 1 && semitones === 3) {
      issues.push({
        severity: "error",
        code: "AUGMENTED_SECOND",
        measureNumber: curr.measureNumber,
        voices: [voice],
        messageLv: `${curr.measureNumber}. takts (${voice}): aizliegta melodiskā palielinātā sekunda (${formatLatvianNoteName(prev.note)} -> ${formatLatvianNoteName(curr.note)}).`,
      });
    }

    if (diatonicDiff === 3 && semitones === 6) {
      issues.push({
        severity: "error",
        code: "AUGMENTED_FOURTH",
        measureNumber: curr.measureNumber,
        voices: [voice],
        messageLv: `${curr.measureNumber}. takts (${voice}): aizliegts melodiskais tritons jeb palielinātā kvarta (${formatLatvianNoteName(prev.note)} -> ${formatLatvianNoteName(curr.note)}).`,
      });
    }

    if (semitones > 12) {
      issues.push({
        severity: "error",
        code: "MELODIC_LEAP_TOO_LARGE",
        measureNumber: curr.measureNumber,
        voices: [voice],
        messageLv: `${curr.measureNumber}. takts (${voice}): melodiskais lēciens pārsniedz oktāvu (${semitones} pustoņi).`,
      });
    }
  }
}

export function validateMusicalPeriod(
  data: MusicalPeriodData,
  requirements?: PeriodRequirements
): ValidationReport {
  const issues: ValidationIssue[] = [];
  const expectedTicks = TIME_SIGNATURE_TICKS[data.timeSignature];
  const expectedBars = requirements?.lengthBars ?? data.lengthBars;
  const resolvedVfKey = mapLatvianKeyToVexFlow(
    data.keyNameLv,
    data.vexflowKeySignature
  );

  if (data.measures.length !== expectedBars) {
    issues.push({
      severity: "error",
      code: "MEASURE_COUNT",
      measureNumber: 1,
      messageLv: `Periodā jābūt tieši ${expectedBars} taktīm (4+4 vai 8+8), bet ir ${data.measures.length}.`,
    });
  }

  if (data.measures.some((measure, index) => measure.measureNumber !== index + 1)) {
    issues.push({ severity: "error", code: "MEASURE_ORDER", measureNumber: 1, messageLv: "Taktis jāsakārto no pirmās līdz pēdējai bez pārlēcieniem." });
  }
  const measureNumbers = data.measures
    .map((m) => m.measureNumber)
    .filter((number) => Number.isInteger(number));
  const uniqueMeasureNumbers = new Set(measureNumbers);
  for (let measureNumber = 1; measureNumber <= expectedBars; measureNumber++) {
    if (!uniqueMeasureNumbers.has(measureNumber)) {
      issues.push({
        severity: "error",
        code: "MEASURE_SEQUENCE",
        measureNumber,
        messageLv: `${measureNumber}. takts periodā trūkst vai ir nepareizi sanumurēts.`,
      });
    }
  }
  for (const measureNumber of measureNumbers) {
    if (measureNumbers.filter((number) => number === measureNumber).length > 1) {
      issues.push({
        severity: "error",
        code: "MEASURE_SEQUENCE",
        measureNumber,
        messageLv: `${measureNumber}. takts ir atkārtots periodā.`,
      });
    }
  }

  const requiredVoices: VoiceName[] =
    data.mode === "soprano_only"
      ? ["soprano"]
      : data.mode === "bass_only"
        ? ["bass"]
        : ["soprano", "alto", "tenor", "bass"];

  const forbiddenVoices: VoiceName[] = (
    ["soprano", "alto", "tenor", "bass"] as VoiceName[]
  ).filter((v) => !requiredVoices.includes(v));

  for (const m of data.measures) {
    for (const v of requiredVoices) {
      const notes = m[v] ?? [];
      if (notes.length === 0) {
        issues.push({
          severity: "error",
          code: "MISSING_VOICE",
          measureNumber: m.measureNumber,
          voices: [v],
          messageLv: `${m.measureNumber}. taktī trūkst obligātās balss (${v}).`,
        });
        continue;
      }

      const tickSum = notes.reduce(
        (acc, n) => acc + (DURATION_TICKS[n.duration] ?? 0),
        0
      );
      if (tickSum !== expectedTicks) {
        issues.push({
          severity: "error",
          code: "RHYTHM_SUM",
          measureNumber: m.measureNumber,
          voices: [v],
          messageLv: `${m.measureNumber}. taktī (${v}) ilgumu summa ir ${tickSum}/16, bet taktsmēram ${data.timeSignature} jābūt ${expectedTicks}/16.`,
        });
      }
    }

    for (const v of forbiddenVoices) {
      if (m[v] && m[v]!.length > 0) {
        issues.push({
          severity: "error",
          code: "FORBIDDEN_VOICE_IN_MODE",
          measureNumber: m.measureNumber,
          voices: [v],
          messageLv: `${m.measureNumber}. taktī režīmā "${data.mode}" nedrīkst būt balss "${v}".`,
        });
      }
    }

    if (data.mode === "bass_only") {
      const missingFn = (m.bass ?? []).some(
        (n) => !n.isRest && !n.harmonicFunction
      );
      if (missingFn) {
        issues.push({
          severity: "warning",
          code: "MISSING_HARMONIC_FUNCTION",
          measureNumber: m.measureNumber,
          voices: ["bass"],
          messageLv: `${m.measureNumber}. taktī basa uzdevumā pie harmonijas maiņām ieteicams norādīt funkciju (piem., T5/3, K6/4, D7).`,
        });
      }
    }
  }

  for (const v of requiredVoices) {
    checkMelodicLine(v, buildTimeline(data.measures, v), issues);
  }

  const { tonicPc } = getScaleTonicPitchClass(resolvedVfKey);
  const dominantPc = (tonicPc + 7) % 12;
  const midBarNumber = data.lengthBars / 2;
  const midMeasure = data.measures.find((m) => m.measureNumber === midBarNumber);
  const lastMeasure = data.measures.find((m) => m.measureNumber === data.lengthBars);

  if (midMeasure && data.mode !== "soprano_only" && (!requirements || readPeriodConditions(requirements).middle === "half")) {
    const midFunctions = (midMeasure.bass ?? [])
      .map((n) => n.harmonicFunction ?? "")
      .join(" ");
    if (!/\bD|\bV(?!I)/i.test(midFunctions)) {
      issues.push({
        severity: "warning",
        code: "MID_CADENCE_HALF",
        measureNumber: midBarNumber,
        messageLv: `${midBarNumber}. taktī (1. teikuma beigās) ieteicama pusbeigu kadence uz dominantes (D vai K6/4 -> D).`,
      });
    }
  }

  if (lastMeasure) {
    const anchorVoice =
      data.mode === "soprano_only" ? lastMeasure.soprano : lastMeasure.bass;
    const lastNote = (anchorVoice ?? []).filter((n) => !n.isRest).pop();

    if (lastNote) {
      const lastPc = toMidi(lastNote) % 12;
      if (data.cadenceType === "authentic" || data.cadenceType === "plagal") {
        if (lastPc !== tonicPc) {
          issues.push({
            severity: "error",
            code: "FINAL_CADENCE_TONIC",
            measureNumber: lastMeasure.measureNumber,
            messageLv: `Perioda pēdējai notij (${lastMeasure.measureNumber}. taktī) jābūt tonikai (${data.keyNameLv}), nevis ${formatLatvianNoteName(lastNote)}.`,
          });
        }
      } else if (data.cadenceType === "deceptive") {
        const fn = (lastNote.harmonicFunction ?? "").toUpperCase();
        if (!fn.includes("VI") && lastPc === dominantPc) {
          issues.push({
            severity: "warning",
            code: "DECEPTIVE_CADENCE_CHECK",
            measureNumber: lastMeasure.measureNumber,
            messageLv: `Pārtrauktajā kadencē (${lastMeasure.measureNumber}. taktī) pēc D vai D7 jāseko VI pakāpei.`,
          });
        }
      }
    }

    if (data.mode === "satb_period" && data.cadenceType === "authentic") {
      const lastBass = (lastMeasure.bass ?? []).filter((n) => !n.isRest).pop();
      const lastSop = (lastMeasure.soprano ?? []).filter((n) => !n.isRest).pop();
      if (lastBass && toMidi(lastBass) % 12 !== tonicPc) {
        issues.push({
          severity: "error",
          code: "AUTHENTIC_BASS_ROOT",
          measureNumber: lastMeasure.measureNumber,
          voices: ["bass"],
          messageLv: `Pilnajā autentiskajā kadencē (${lastMeasure.measureNumber}. taktī) basam jānoslēdzas uz tonikas pamattoņa.`,
        });
      }
      if (
        lastSop &&
        toMidi(lastSop) % 12 !== tonicPc &&
        (lastSop.harmonicFunction ?? "").includes("T")
      ) {
        issues.push({
          severity: "warning",
          code: "PERFECT_CADENCE_SOPRANO",
          measureNumber: lastMeasure.measureNumber,
          voices: ["soprano"],
          messageLv: `Pilnīgākai noslēguma kadencei (${lastMeasure.measureNumber}. taktī) soprānam vēlams nonākt uz tonikas prīmas.`,
        });
      }
    }
  }

  if (data.mode === "satb_period") {
    const slices = extractVerticalSlices(data);
    const voiceOrder: VoiceName[] = ["bass", "tenor", "alto", "soprano"];

    for (let i = 0; i < slices.length; i++) {
      const s = slices[i];
      if (!s.soprano || !s.alto || !s.tenor || !s.bass) continue;

      const bassFunction = s.bass.harmonicFunction ?? "";
      if (bassFunction.trim()) {
        const functionSpec = getFunctionPitchClasses(
          bassFunction,
          tonicPc,
          resolvedVfKey.endsWith("m")
        );
        const voiceNotes: Array<[VoiceName, PeriodNote]> = [
          ["soprano", s.soprano],
          ["alto", s.alto],
          ["tenor", s.tenor],
          ["bass", s.bass],
        ];
        for (const [voice, note] of voiceNotes) {
          if (!functionSpec.allowed.has(toMidi(note) % 12)) {
            issues.push({
              severity: "error",
              code: "FUNCTION_VOICE_MISMATCH",
              measureNumber: s.measureNumber,
              voices: [voice],
              messageLv: `${s.measureNumber}. taktī balsī ${voice} nots ${formatLatvianNoteName(note)} neatbilst harmoniskajai funkcijai ${bassFunction}.`,
            });
          }
        }
        if (
          functionSpec.requiredBass !== undefined &&
          toMidi(s.bass) % 12 !== functionSpec.requiredBass
        ) {
          issues.push({
            severity: "error",
            code: "FUNCTION_INVERSION",
            measureNumber: s.measureNumber,
            voices: ["bass"],
            messageLv: `${s.measureNumber}. taktī funkcijas ${bassFunction} basa apvērsums neatbilst norādītajai funkcijai.`,
          });
        }
      }

      const mS = toMidi(s.soprano);
      const mA = toMidi(s.alto);
      const mT = toMidi(s.tenor);
      const mB = toMidi(s.bass);

      if (mB > mT || mT > mA || mA > mS) {
        issues.push({
          severity: "error",
          code: "VOICE_CROSSING",
          measureNumber: s.measureNumber,
          voices: voiceOrder,
          messageLv: `${s.measureNumber}. taktī konstatēta balsu krustošanās (B=${formatLatvianNoteName(s.bass)}, T=${formatLatvianNoteName(s.tenor)}, A=${formatLatvianNoteName(s.alto)}, S=${formatLatvianNoteName(s.soprano)}).`,
        });
      }

      if (mS - mA > 12) {
        issues.push({
          severity: "error",
          code: "SPACING_SA",
          measureNumber: s.measureNumber,
          voices: ["soprano", "alto"],
          messageLv: `${s.measureNumber}. taktī atstarpe starp soprānu un altu pārsniedz oktāvu (${mS - mA} pustoņi).`,
        });
      }

      if (mA - mT > 12) {
        issues.push({
          severity: "error",
          code: "SPACING_AT",
          measureNumber: s.measureNumber,
          voices: ["alto", "tenor"],
          messageLv: `${s.measureNumber}. taktī atstarpe starp altu un tenoru pārsniedz oktāvu (${mA - mT} pustoņi).`,
        });
      }

      if (mT - mB > 24) {
        issues.push({
          severity: "warning",
          code: "SPACING_TB",
          measureNumber: s.measureNumber,
          voices: ["tenor", "bass"],
          messageLv: `${s.measureNumber}. taktī atstarpe starp tenoru un basu pārsniedz divas oktāvas.`,
        });
      }

      if (i === 0) continue;
      const prev = slices[i - 1];
      if (!prev.soprano || !prev.alto || !prev.tenor || !prev.bass) continue;

      const pairs: Array<[VoiceName, VoiceName]> = [
        ["bass", "tenor"],
        ["bass", "alto"],
        ["bass", "soprano"],
        ["tenor", "alto"],
        ["tenor", "soprano"],
        ["alto", "soprano"],
      ];

      for (const [lowV, highV] of pairs) {
        const l1 = toMidi(prev[lowV]!);
        const h1 = toMidi(prev[highV]!);
        const l2 = toMidi(s[lowV]!);
        const h2 = toMidi(s[highV]!);

        if (l1 === l2 && h1 === h2) continue;

        const interval1 = h1 - l1;
        const interval2 = h2 - l2;
        const currLowMove = l2 - l1;
        const currHighMove = h2 - h1;

        if (l1 !== l2 && h1 !== h2) {
          const sameDirection =
            currLowMove !== 0 &&
            currHighMove !== 0 &&
            Math.sign(currLowMove) === Math.sign(currHighMove);

          if (!sameDirection) continue;

          if (interval1 % 12 === 7 && interval2 % 12 === 7) {
            issues.push({
              severity: "error",
              code: "PARALLEL_FIFTHS",
              measureNumber: s.measureNumber,
              voices: [lowV, highV],
              messageLv: `${s.measureNumber}. taktī aizliegtas paralēlas kvintas starp ${lowV} un ${highV} (${formatLatvianNoteName(prev[lowV]!)}-${formatLatvianNoteName(prev[highV]!)} -> ${formatLatvianNoteName(s[lowV]!)}-${formatLatvianNoteName(s[highV]!)}).`,
            });
          }

          if (interval1 % 12 === 0 && interval2 % 12 === 0) {
            const isUnison = interval1 === 0 && interval2 === 0;
            issues.push({
              severity: "error",
              code: isUnison ? "PARALLEL_UNISONS" : "PARALLEL_OCTAVES",
              measureNumber: s.measureNumber,
              voices: [lowV, highV],
              messageLv: `${s.measureNumber}. taktī aizliegtas ${isUnison ? "paralēlas prīmas" : "paralēlas oktāvas"} starp ${lowV} un ${highV}.`,
            });
          }

          if (lowV === "bass" && highV === "soprano") {
            const sameDir = (l2 - l1) * (h2 - h1) > 0;
            const sopLeap = Math.abs(h2 - h1) > 2;
            if (sameDir && sopLeap && (interval2 % 12 === 0 || interval2 % 12 === 7)) {
              issues.push({
                severity: "warning",
                code: "HIDDEN_FIFTH_OCTAVE",
                measureNumber: s.measureNumber,
                voices: ["bass", "soprano"],
                messageLv: `${s.measureNumber}. taktī slēptā ${interval2 % 12 === 0 ? "oktāva" : "kvinta"} malējās balsīs.`,
              });
            }
          }
        }
      }

      const prevFn = (prev.bass.harmonicFunction ?? "").toUpperCase();
      const currFn = (s.bass.harmonicFunction ?? "").toUpperCase();
      const isD7 = dominantSeventhBassInterval(prevFn) !== undefined;
      const isVII7 = prevFn.includes("VII7");
      if ((isD7 || isVII7) && (currFn.includes("T") || currFn.includes("VI"))) {
        const seventhPc = isD7
          ? (tonicPc + 5) % 12
          : (tonicPc + 9) % 12;
        if (isVII7 && resolvedVfKey.endsWith("m")) {
          const minorVII7SeventhPc = (tonicPc + 8) % 12;
          for (const v of ["soprano", "alto", "tenor", "bass"] as VoiceName[]) {
            const prevN = prev[v]!;
            const currN = s[v]!;
            if (toMidi(prevN) % 12 === minorVII7SeventhPc) {
              const delta = toMidi(currN) - toMidi(prevN);
              if (delta !== -1 && delta !== -2) {
                issues.push({
                  severity: "error",
                  code: "VII7_SEVENTH_RESOLUTION",
                  measureNumber: s.measureNumber,
                  voices: [v],
                  messageLv: `${s.measureNumber}. taktī (${v}): VII7 septīmai (${formatLatvianNoteName(prevN)}) jāatrisinās lejup par sekundes soli.`,
                });
              }
            }
          }
        }

        for (const v of ["soprano", "alto", "tenor", "bass"] as VoiceName[]) {
          const prevN = prev[v]!;
          const currN = s[v]!;
          if (toMidi(prevN) % 12 === seventhPc) {
            const delta = toMidi(currN) - toMidi(prevN);
            if (delta !== -1 && delta !== -2) {
              issues.push({
                severity: "error",
                code: isD7 ? "D7_SEVENTH_RESOLUTION" : "VII7_SEVENTH_RESOLUTION",
                measureNumber: s.measureNumber,
                voices: [v],
                messageLv: `${s.measureNumber}. taktī (${v}): ${isD7 ? "D7" : "VII7"} septīmai (${formatLatvianNoteName(prevN)}) jāatrisinās lejup par sekundes soli.`,
              });
            }
          }
        }

        const leadingTonePc = (tonicPc + 11) % 12;
        for (const v of ["soprano", "alto", "tenor", "bass"] as VoiceName[]) {
          const prevN = prev[v]!;
          const currN = s[v]!;
          if (toMidi(prevN) % 12 === leadingTonePc) {
            const delta = toMidi(currN) - toMidi(prevN);
            if (delta !== 1) {
              issues.push({
                severity: "error",
                code: "LEADING_TONE_RESOLUTION",
                measureNumber: s.measureNumber,
                voices: [v],
                messageLv: `${s.measureNumber}. taktī (${v}): vadošajam tonim (${formatLatvianNoteName(prevN)}) jāatrisinās augšup par pustoni tonikā.`,
              });
            }
          }
        }
      }
    }
  }

  // Several vertical slices of one bar can report the same problem; show it once.
  const seen = new Set<string>();
  const uniqueIssues = issues.filter((issue) => {
    const key = `${issue.code}|${issue.measureNumber}|${issue.voices?.join(",") ?? ""}|${issue.messageLv}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const errors = uniqueIssues.filter((i) => i.severity === "error");
  const warnings = uniqueIssues.filter((i) => i.severity === "warning");

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    checkedMeasures: data.measures.length,
  };
}

/** Enforce requested phrase endings against pitches, not against cadence labels. */
export function checkRequestedPeriodConditions(
  data: MusicalPeriodData,
  requirements: PeriodRequirements,
  conditions: ReturnType<typeof readPeriodConditions>
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const issue = (code: string, measureNumber: number, messageLv: string, severity: "error" | "warning" = "error") =>
    issues.push({ code, measureNumber, messageLv, severity });
  const expectedKey = mapLatvianKeyToVexFlow(requirements.keyNameLv ?? "C-dur");
  if (data.keyNameLv.trim().toLowerCase() !== (requirements.keyNameLv ?? "C-dur").toLowerCase() || data.vexflowKeySignature !== expectedKey) {
    issue("REQUESTED_KEY", 1, `Periodam jābūt tonalitātē ${requirements.keyNameLv ?? "C-dur"}.`);
  }
  if (requirements.level && requirements.level !== data.level) {
    issue("REQUESTED_LEVEL", 1, "Periodam jāsaglabā izvēlētais grūtības līmenis.");
  }
  if (conditions.hasOtherText) {
    issue("CUSTOM_NOT_FULLY_VERIFIED", 1, "Pārējos brīvā teksta nosacījumus Maestro nevar pārbaudīt automātiski. Pārbaudi tos partitūrā.", "warning");
  }
  if (conditions.tetrachord) {
    const voices: VoiceName[] = conditions.tetrachordVoice ? [conditions.tetrachordVoice] : ["soprano", "alto", "tenor", "bass"];
    const hasTetrachord = voices.some(voice => containsPhrygianTetrachord(data.measures.flatMap(measure => measure[voice] ?? [])));
    if (!hasTetrachord) issue("PHRYGIAN_TETRACHORD", 1, "Prasītajā balsī nav frīģiskā tetrahorda: pustonis–tonis–tonis augšup vai apgrieztā secībā lejup.");
  }
  const { tonicPc, isMinor } = getScaleTonicPitchClass(expectedKey);
  const mid = (requirements.lengthBars ?? data.lengthBars) / 2;
  const last = mid * 2;
  const slices = extractVerticalSlices(data);
  const pc = (note: PeriodNote) => (toMidi(note) - tonicPc + 120) % 12;
  const third = isMinor ? 3 : 4;
  const sixth = isMinor ? 8 : 9;
  const getPitches = (slice?: VerticalSlice) => [slice?.bass, slice?.tenor, slice?.alto, slice?.soprano];
  const chordMatches = (slice: VerticalSlice | undefined, root: number, required: number[], optional: number[] = []) => {
    const notes = getPitches(slice);
    if (!notes.every((note): note is PeriodNote => Boolean(note))) return false;
    const pitches = notes.map(pc);
    return pitches[0] === root && required.every(p => pitches.includes(p))
      && pitches.every(p => required.includes(p) || optional.includes(p));
  };
  const dominant = (slice?: VerticalSlice) =>
    chordMatches(slice, 7, [7, 11, 2]) || chordMatches(slice, 7, [7, 11, 5], [2]);
  const tonic = (slice?: VerticalSlice) => chordMatches(slice, 0, [0, third], [7]);
  const subdominant = (slice?: VerticalSlice) => chordMatches(slice, 5, [5, sixth, 0]);
  const submediant = (slice?: VerticalSlice) => chordMatches(slice, sixth, [sixth, 0, third]);
  if (data.mode === "satb_period" && requirements.includeSeventhChords !== undefined) {
    const hasSeventh = (s: VerticalSlice, role: number) => {
      const notes = getPitches(s);
      if (!notes.every((note): note is PeriodNote => Boolean(note))) return false;
      const pitches = notes.map(pc);
      return pitches[0] === role && [7, 11, 5].every(p => pitches.includes(p))
        && pitches.every(p => [7, 11, 5, 2].includes(p))
        && (role === 7 || pitches.includes(2));
    };
    if (requirements.includeSeventhChords &&
        (!slices.some(s => hasSeventh(s, 7)) || !slices.some(s => [11, 2, 5].some(root => hasSeventh(s, root))))) {
      issue("REQUESTED_SEVENTHS", 1, "Periodā jāskan D7 pamatstāvoklī un vismaz vienam tā apvērsumam.");
    }
  }
  const midpointLabel = "1. teikuma beigās";
  const endingLabel = "perioda beigās";
  for (const [bar, firstBar, ending, label] of [
    [mid, 1, conditions.middle, midpointLabel],
    [last, mid + 1, conditions.final, endingLabel],
  ] as const) {
    if (data.mode !== "satb_period") {
      // A single line does not establish a four-part cadence. Only enforce an
      // explicitly requested midpoint anchor when the bass is supplied.
      const lastBass = (data.measures.find(m => m.measureNumber === bar)?.bass ?? []).at(-1);
      const target = ending === "half" ? 7 : ending === "deceptive" ? sixth : 0;
      if (data.mode === "bass_only" && (bar === last || conditions.explicitMiddle) &&
        (!lastBass || lastBass.isRest || pc(lastBass) !== target)) {
        issue("BASS_CADENCE_ANCHOR", bar, `Basam ${label} jāatbilst kadencei: ${PHRASE_ENDING_DESCRIPTION[ending]}.`);
      }
      continue;
    }
    const phrase = slices.filter(s => s.measureNumber >= firstBar && s.measureNumber <= bar);
    const end = phrase.at(-1);
    const signature = (s?: VerticalSlice) => {
      const notes = getPitches(s);
      return notes[0] ? [pc(notes[0]), ...Array.from(new Set(notes.filter((n): n is PeriodNote => Boolean(n)).map(pc))).sort()].join() : "";
    };
    const previous = phrase.slice(0, -1).reverse().find(s => signature(s) !== signature(end));
    const valid = end?.measureNumber === bar && (
      ending === "half" ? dominant(end) && !!previous && !dominant(previous) :
      ending === "authentic" ? dominant(previous) && tonic(end) && !!end.soprano && pc(end.soprano) === 0 :
      ending === "plagal" ? subdominant(previous) && tonic(end) :
      dominant(previous) && submediant(end)
    );
    if (!valid) issue(bar === mid ? "REQUESTED_MID_CADENCE" : "REQUESTED_FINAL_CADENCE", bar, `Jāskan ${label}: ${PHRASE_ENDING_DESCRIPTION[ending]}.`);
  }
  return issues;
}
