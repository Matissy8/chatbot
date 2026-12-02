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

function extractVerticalSlices(data: MusicalPeriodData): VerticalSlice[] {
  const slices: VerticalSlice[] = [];
  const ticksPerMeasure = TIME_SIGNATURE_TICKS[data.timeSignature];

  for (const m of data.measures) {
    const mapVoice = (voice: VoiceName) => {
      const result: Array<{ start: number; end: number; note: PeriodNote }> = [];
      let cursor = 0;
      for (const n of m[voice] ?? []) {
        const len = DURATION_TICKS[n.duration] ?? 0;
        if (!n.isRest && len > 0) {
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
        arr.find((e) => e.start <= tick && e.end > tick)?.note;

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

  if (midMeasure && data.mode !== "soprano_only") {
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

        if (l1 !== l2 && h1 !== h2) {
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
      if (prevFn.includes("D7") && (currFn.includes("T") || currFn.includes("VI"))) {
        const seventhPc = (tonicPc + 5) % 12;
        for (const v of ["soprano", "alto", "tenor"] as VoiceName[]) {
          const prevN = prev[v]!;
          const currN = s[v]!;
          if (toMidi(prevN) % 12 === seventhPc) {
            const delta = toMidi(currN) - toMidi(prevN);
            if (delta !== -1 && delta !== -2) {
              issues.push({
                severity: "error",
                code: "D7_SEVENTH_RESOLUTION",
                measureNumber: s.measureNumber,
                voices: [v],
                messageLv: `${s.measureNumber}. taktī (${v}): D7 septīmai (${formatLatvianNoteName(prevN)}) jāatrisinās pakāpi lejup uz III pakāpi.`,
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
