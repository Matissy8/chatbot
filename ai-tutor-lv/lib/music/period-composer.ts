import { fullPeriodRequirements, projectPeriod } from "./period-projection";
import { checkRequestedPeriodConditions, validateMusicalPeriod } from "./harmony-validator";
import { readPeriodConditions, type PhraseEnding } from "./period-conditions";
import { DURATION_TICKS, TIME_SIGNATURE_TICKS, getScaleTonicPitchClass, mapLatvianKeyToVexFlow, toDiatonicIndex, toMidi,
  type DiatonicStep, type MusicalPeriodData, type NoteDuration, type PeriodMeasure, type PeriodNote, type PeriodRequirements, type VoiceName } from "./period-types";

type Voicing = [PeriodNote, PeriodNote, PeriodNote, PeriodNote];
type Chord = { label: string; degrees: number[]; bass: number; finalSoprano?: number; linkedBass?: number };
interface Event { chord: Chord; duration: NoteDuration; measure: number }
const LETTERS: DiatonicStep[] = ["C", "D", "E", "F", "G", "A", "H"];
const NATURALS = [0, 2, 4, 5, 7, 9, 11];
const VOICES: VoiceName[] = ["bass", "tenor", "alto", "soprano"];
const RANGES = [[40, 64], [48, 69], [53, 76], [60, 81]];
const ACCIDENTALS = ["bb", "b", "", "#", "##"] as const;
const DURATIONS = Object.keys(DURATION_TICKS) as NoteDuration[];
const MIDI = (voice: Voicing) => voice.map(toMidi);
const mod = (n: number) => ((n % 12) + 12) % 12;
const offsets = (minor: boolean) => [0, 2, minor ? 3 : 4, 5, 7, minor ? 8 : 9, 11, 10, 8, 3, 6, 9];
const letterAt = [0, 1, 2, 3, 4, 5, 6, 6, 5, 2, 3, 5];

function chord(label: string, degrees: number[], bass = degrees[0]): Chord {
  return { label, degrees, bass };
}
const I = chord("T", [0, 2, 4]);
const I6 = chord("T6", [0, 2, 4], 2);
const IV = chord("S", [3, 5, 0]);
const IV6 = chord("S6", [3, 5, 0], 5);
const II6 = chord("II6", [1, 3, 5], 3);
const II65 = chord("II6/5", [1, 3, 5, 0], 3);
const DD = chord("DD", [1, 10, 11]);
const DD7 = chord("DD7", [1, 10, 11, 0]);
const V = chord("D", [4, 6, 1]);
const V7 = chord("D7", [4, 6, 1, 3]);
const V65 = chord("D6/5", [4, 6, 1, 3], 6);
const VI = chord("VI", [5, 0, 2]);
const bVII = chord("♭VII", [7, 1, 3]);
const bVI = chord("♭VI", [8, 0, 9]);
const K = chord("K6/4", [0, 2, 4], 4);

function phraseClose(ending: PhraseEnding, useSeventh: boolean): Chord[] {
  if (ending === "half") return [K, V];
  if (ending === "plagal") return [IV, { ...I, finalSoprano: 0 }];
  if (ending === "deceptive") return [useSeventh ? V7 : V, VI];
  return [useSeventh ? V7 : V, { ...I, finalSoprano: 0 }];
}

function distribute(total: number, count: number): NoteDuration[] {
  if (count === 0) return [];
  for (const duration of DURATIONS.slice().sort((a, b) => Math.abs(DURATION_TICKS[a] - total / count) - Math.abs(DURATION_TICKS[b] - total / count))) {
    const length = DURATION_TICKS[duration];
    if (count === 1 && length === total) return [duration];
    if (count > 1 && length < total) {
      const remaining = distribute(total - length, count - 1);
      if (remaining.length === count - 1) return [duration, ...remaining];
    }
  }
  return [];
}

function toNote(midi: number, letterIdx: number): PeriodNote | undefined {
  for (let octave = 2; octave <= 6; octave++) {
    const offset = midi - ((octave + 1) * 12 + NATURALS[letterIdx]);
    if (offset >= -2 && offset <= 2) {
      return { step: LETTERS[letterIdx], accidental: ACCIDENTALS[offset + 2], octave, duration: "w" };
    }
  }
}

function spellVoicings(spec: Chord, tonic: number, rootLetter: number, minor: boolean): Voicing[] {
  const scale = offsets(minor);
  const perVoice = RANGES.map(([min, max], voice) => {
    const degrees = voice === 0 ? [spec.bass] : voice === 3 && spec.finalSoprano !== undefined ? [spec.finalSoprano] : spec.degrees;
    return degrees.flatMap(degree => Array.from({ length: max - min + 1 }, (_, index) => min + index)
      .filter(midi => mod(midi - tonic) === scale[degree])
      .flatMap(midi => {
        const note = toNote(midi, (rootLetter + letterAt[degree]) % 7);
        return note ? [{ degree, note, midi }] : [];
      }));
  });
  const result: Voicing[] = [];
  for (const b of perVoice[0]) for (const t of perVoice[1]) for (const a of perVoice[2]) for (const s of perVoice[3]) {
    if (t.midi <= b.midi || t.midi - b.midi > 19 || a.midi <= t.midi || a.midi - t.midi > 12 || s.midi <= a.midi || s.midi - a.midi > 12) continue;
    const degrees = [b.degree, t.degree, a.degree, s.degree];
    const omittedFifth = (spec.label === "T" && degrees.filter(p => p === 0).length === 3) ||
      (spec.label === "D7" && degrees.filter(p => p === 4).length === 2);
    if (!spec.degrees.every(degree => degrees.includes(degree) ||
      (omittedFifth && degree === spec.degrees[2]))) continue;
    if ([6, 10].some(d => degrees.filter(p => p === d).length > 1)) continue;
    result.push([b.note, t.note, a.note, s.note]);
  }
  return result;
}

function motion(a: Voicing, b: Voicing, prev: Chord, next: Chord, tonic: number, minor: boolean): number {
  const ap = MIDI(a);
  const bp = MIDI(b);
  const delta = bp.map((pitch, i) => pitch - ap[i]);
  if (next.linkedBass !== undefined && delta[0] !== next.linkedBass) return Infinity;
  for (let i = 0; i < 4; i++) {
    if (Math.abs(delta[i]) > (i === 0 ? 9 : 7)) return Infinity;
    if (Math.abs(toDiatonicIndex(a[i]) - toDiatonicIndex(b[i])) === 1 && Math.abs(delta[i]) === 3) return Infinity;
    if (prev === DD || prev === DD7) {
      if ((mod(ap[i] - tonic) === 6 && delta[i] !== 1) ||
          (prev === DD7 && mod(ap[i] - tonic) === 0 && delta[i] !== -1)) return Infinity;
    }
    if (prev === II65 && mod(ap[i] - tonic) === 0 && ![-1, -2, 0].includes(delta[i])) return Infinity;
    if (prev.label.startsWith("D") && (next.label === "T" || next.label === "VI")) {
      // The leading tone and seventh resolve in the very voices in which they occur.
      if (mod(ap[i] - tonic) === 11 && delta[i] !== 1) return Infinity;
      if (prev.degrees.includes(3) && mod(ap[i] - tonic) === 5 && delta[i] !== (minor ? -2 : -1)) return Infinity;
    }
    for (let j = i + 1; j < 4; j++) {
      if (delta[i] * delta[j] <= 0) continue;
      const before = mod(ap[j] - ap[i]);
      const after = mod(bp[j] - bp[i]);
      if ((after === 0 || after === 7) && (before === after || (i === 0 && j === 3 && Math.abs(delta[3]) > 2))) return Infinity;
    }
  }
  return delta.reduce((sum, step, index) => sum + Math.abs(step) * (index === 0 ? 0.6 : 1), 0);
}

function planPhrase(prefix: Chord[], end: Chord[], start: number, size: number, ticks: number): Event[] {
  const bars: Chord[][] = [...prefix.map(c => [c])];
  // Cadential motion fits in the final bar; the rest of the phrase has actual harmonic movement.
  while (bars.length < size - 1) {
    const c = [I6, IV, I][bars.length % 3];
    bars.push([c === bars.at(-1)?.at(-1) ? I : c]);
  }
  while (bars.length > size - 1) {
    const index = bars.slice(0, -1).reduce((best, bar, i) =>
      bar.length + bars[i + 1].length < bars[best].length + bars[best + 1].length ? i : best, 0);
    bars[index].push(...bars.splice(index + 1, 1)[0]);
  }
  bars.push(end);
  return bars.flatMap((bar, i) => {
    const durations = distribute(ticks, bar.length);
    return bar.map((chord, j) => ({ chord, duration: durations[j], measure: start + i }));
  });
}

export function canComposePeriod(req: PeriodRequirements): boolean {
  const conditions = readPeriodConditions(req);
  return !conditions.hasOtherText && conditions.final !== "half" && (!conditions.tetrachord ||
    !conditions.tetrachordVoice || conditions.tetrachordVoice === "bass");
}

export function composeCheckedPeriod(req: PeriodRequirements, vary = false): MusicalPeriodData | undefined {
  const full = fullPeriodRequirements(req);
  if (!canComposePeriod(full)) return;
  const high = full.level === "high_school";
  const styles = high ? (vary && Math.random() < 0.5 ? [4, 3, 2, 1] : [3, 4, 1, 2]) : [0];
  for (const style of styles) {
    const score = composeFullPeriod(full, style, vary);
    if (score) return projectPeriod(score, req.mode);
  }
}

function composeFullPeriod(req: PeriodRequirements, style: number, vary: boolean): MusicalPeriodData | undefined {
  if (!canComposePeriod(req)) return;
  const conditions = readPeriodConditions(req);
  if (conditions.final === "half") return;
  const keyNameLv = req.keyNameLv ?? "C-dur";
  const key = mapLatvianKeyToVexFlow(keyNameLv);
  const rootLetter = LETTERS.indexOf((key[0] === "B" ? "H" : key[0]) as DiatonicStep);
  const { tonicPc, isMinor } = getScaleTonicPitchClass(key);
  const signature = req.timeSignature ?? "4/4";
  const length = req.lengthBars ?? 8;
  const sevenths = req.includeSeventhChords !== false;
  const scaleBass = [I, { ...bVII, linkedBass: -2 }, { ...bVI, linkedBass: -2 }, { ...V, linkedBass: -1 }];
  const tetrAtEnd = conditions.tetrachord && ["half", "authentic", "deceptive"].includes(conditions.middle);
  let firstPrefix = conditions.tetrachord ?
    (tetrAtEnd ? scaleBass.slice(0, 3) : scaleBass) : [I, I6, IV];
  const firstClose = phraseClose(conditions.middle, conditions.tetrachord && sevenths);
  if (tetrAtEnd) {
    if (conditions.middle === "half") firstClose.splice(0, firstClose.length, scaleBass[3]);
    else firstClose[0] = { ...firstClose[0], linkedBass: -1 };
    if (length > 8) firstPrefix.unshift(I, I6, IV, I);
  }
  let secondPrefix = sevenths ? [I, V65, I, IV] : [I, I6, IV];
  if (sevenths && conditions.final === "plagal") secondPrefix = [I, V65, I, V7, I, IV];

  if (style) {
    const introType = style % 2;
    if (!conditions.tetrachord) firstPrefix = introType === 1
      ? [I, I6, IV6, II6]
      : [I, IV, I6, II6];
    if (style >= 3 && !conditions.tetrachord) {
      firstPrefix = introType === 1 ? [I, sevenths ? DD7 : DD, V, I6, IV6, II6]
        : [I, IV, I6, sevenths ? DD7 : DD, V, I, II6];
    }
    const predominant = sevenths ? II65 : II6;
    if (conditions.final === "authentic") {
      secondPrefix = sevenths
        ? (introType === 1 ? [I, V65, I, IV6, predominant, K] : [I6, V65, I, predominant, K])
        : (introType === 1 ? [I, I6, IV6, predominant, K] : [I6, IV, I6, predominant, K]);
    } else if (conditions.final === "deceptive") {
      secondPrefix = sevenths ? [I, V65, I, predominant, K] : [I, I6, IV6, predominant, K];
    } else {
      secondPrefix = sevenths ? [I, V65, I, predominant, V7, I, IV6] : [I, I6, predominant, V, I, IV6];
    }
  }

  const timeline = [
    ...planPhrase(firstPrefix, firstClose, 1, length / 2, TIME_SIGNATURE_TICKS[signature]),
    ...planPhrase(secondPrefix, phraseClose(conditions.final, sevenths), length / 2 + 1, length / 2, TIME_SIGNATURE_TICKS[signature]),
  ];
  if (timeline.some(event => !event.duration)) return;

  const choices = timeline.map(event => spellVoicings(event.chord, tonicPc, rootLetter, isMinor));
  if (choices.some(variants => !variants.length)) return;
  const routes = choices.map(variants => variants.map(() => ({ cost: Infinity, previous: -1 })));
  const last = choices.length - 1;
  for (const [j, notes] of choices[0].entries()) routes[0][j].cost = Math.abs(toMidi(notes[3]) - 70) * 0.25;
  for (let i = 1; i <= last; i++) {
    for (const [j, next] of choices[i].entries()) {
      for (const [k, prev] of choices[i - 1].entries()) {
        const earlier = routes[i - 1][k].cost;
        if (!Number.isFinite(earlier)) continue;
        const cost = earlier + motion(prev, next, timeline[i - 1].chord, timeline[i].chord, tonicPc, isMinor);
        if (cost < routes[i][j].cost) routes[i][j] = { cost, previous: k };
      }
    }
  }
  const lastCandidates = routes[last].map(({ cost }, index) => ({ cost, index })).filter(x => Number.isFinite(x.cost)).sort((a, b) => a.cost - b.cost);
  if (vary && lastCandidates.length > 1) {
    // Change the final voicing among the best few solutions; keep tighter
    // voice-leading candidates as fallbacks if a path fails final validation.
    const choice = Math.floor(Math.random() * Math.min(5, lastCandidates.length));
    lastCandidates.unshift(...lastCandidates.splice(choice, 1));
  }
  for (const candidate of lastCandidates) {
    const voicings: Voicing[] = [];
    let index = candidate.index;
    for (let i = last; i >= 0; i--) {
      voicings.unshift(choices[i][index]);
      index = routes[i][index].previous;
    }
    const measures: PeriodMeasure[] = Array.from({ length }, (_, i) => ({ measureNumber: i + 1 }));

    for (const [i, event] of timeline.entries()) {
      const measure = measures[event.measure - 1];
      for (const voice of VOICES) {
        const pitch = voicings[i][VOICES.indexOf(voice)];
        const label = event.chord.label;
        const figuredBass = ["T6", "S6", "II6"].includes(label) ? "6" : label === "K6/4" ? "6/4" : ["D6/5", "II6/5"].includes(label) ? "6/5" : ["D7", "DD7"].includes(label) ? "7" : "5/3";
        (measure[voice] ??= []).push({
          ...pitch, duration: event.duration,
          ...(voice === "bass" ? { harmonicFunction: label, figuredBass } : {}),
        });
      }
    }
    const data: MusicalPeriodData = {
      title: `${keyNameLv} · harmonijas vingrinājums`, mode: req.mode,
      timeSignature: signature, lengthBars: length, keyNameLv, vexflowKeySignature: key,
      cadenceType: conditions.final, level: req.level ?? "intermediate", measures,
      descriptionLv: [
        "Pēc izvēlētajiem iestatījumiem veidots un automātiski pārbaudīts harmonijas vingrinājums.",
        style ? "Padziļināts variants ar II pakāpes akordu, apvērsumiem un blīvāku harmonijas maiņu." : "",
        timeline.some(event => event.chord === DD || event.chord === DD7)
          ? "Pirmajā teikumā dubultdominante atrisinās dominantē." : "",
        conditions.tetrachord ? "Basā iekļauts lejupejošs frīģiskais tetrahords." : "",
      ].filter(Boolean).join(" "),
    };
    if (validateMusicalPeriod(data, req).isValid &&
        !checkRequestedPeriodConditions(data, req, conditions).some(i => i.severity === "error")) return data;
  }
}
