import assert from "node:assert/strict";
import { composeCheckedPeriod } from "../lib/music/period-composer";
import { encodeVoice, HARMONIZATION_VOICES, reviewStudentHarmonization, type StudentScore } from "../lib/music/student-harmonization";
import { toMidi, type MusicalPeriodData } from "../lib/music/period-types";

const req = { mode: "satb_period", keyNameLv: "C-dur", timeSignature: "4/4", lengthBars: 8, cadenceType: "authentic", includeSeventhChords: false } as const;
const full = composeCheckedPeriod(req);
assert(full);
const score = (data: MusicalPeriodData): StudentScore =>
  Object.fromEntries(HARMONIZATION_VOICES.map(v => [v, encodeVoice(data, v)])) as StudentScore;

for (const mode of ["soprano_only", "bass_only"] as const) {
  const given = composeCheckedPeriod({ ...req, mode });
  assert(given);
  const review = (lines: StudentScore) => reviewStudentHarmonization(given, req, lines);
  assert.deepEqual(review(score(full)).errors, [], mode);
  const voice = mode === "soprano_only" ? "soprano" : "bass";
  const changed = structuredClone(full);
  changed.measures[0][voice]![0].accidental = "#";
  assert(review(score(changed)).errors.some(e => e.code === "GIVEN_VOICE_CHANGED" && e.measureNumber === 1));
  const short = structuredClone(full);
  short.measures[1].alto![0].duration = "16";
  assert(review(score(short)).errors.some(e => e.code === "RHYTHM_SUM" && e.measureNumber === 2));
  const wrongCadence = structuredClone(full);
  wrongCadence.measures[7].alto!.at(-1)!.step = "F";
  assert(review(score(wrongCadence)).errors.some(e => e.code === "REQUESTED_FINAL_CADENCE"));
  const parallels = structuredClone(full);
  const twoBars = parallels.measures.slice(0, 2);
  Object.assign(twoBars[0].bass![0], { step: "C", octave: 3, accidental: "" });
  Object.assign(twoBars[0].tenor![0], { step: "G", octave: 3, accidental: "" });
  Object.assign(twoBars[1].bass![0], { step: "D", octave: 3, accidental: "" });
  Object.assign(twoBars[1].tenor![0], { step: "A", octave: 3, accidental: "" });
  assert(review(score(parallels)).errors.some(e => e.code === "PARALLEL_FIFTHS"));
  const brokenTie = structuredClone(full);
  brokenTie.measures[7].alto!.at(-1)!.tieToNext = true;
  assert(review(score(brokenTie)).errors.some(e => e.code === "INVALID_TIE"));
  assert.throws(() => review({ ...score(full), alto: "not a score" }), /taktis/);
  const malformed = score(full);
  malformed.alto = malformed.alto.replace(/^\S+/, "C4/q!");
  assert.throws(() => review(malformed), /nederīgs/);

  // Try redistributing chord tones only, with the given line unchanged. An
  // alternative must sound different while preserving the original pitch set.
  let foundAlternate = false;
  for (const [m, bar] of full.measures.entries()) {
    for (const [n] of (bar.alto ?? []).entries()) {
      const voices = HARMONIZATION_VOICES.filter(v => v !== voice);
      const notes = voices.map(v => bar[v]![n]);
      if (notes.some(note => !note)) continue;
      for (const perm of [[0, 2, 1], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1], [0, 1, 2]]) {
        for (const shift0 of [-1, 0, 1]) for (const shift1 of [-1, 0, 1]) for (const shift2 of [-1, 0, 1]) {
          // A figured bass can constrain the inversion. Keep the bass unchanged.
          if (voice !== "bass" && (perm[2] !== 2 || shift2 !== 0)) continue;
          const variant = structuredClone(full);
          const pitches = [shift0, shift1, shift2].map((shift, j) => ({ ...notes[perm[j]], octave: notes[perm[j]].octave + shift }));
          if (pitches.some(note => note.octave < 2 || note.octave > 6) ||
              pitches.every((note, j) => toMidi(note) === toMidi(notes[j]))) continue;
          voices.forEach((v, j) => Object.assign(variant.measures[m][v]![n], {
            step: pitches[j].step, accidental: pitches[j].accidental, octave: pitches[j].octave,
          }));
          if (review(score(variant)).errors.length === 0) foundAlternate = true;
        }
      }
      if (foundAlternate) break;
    }
    if (foundAlternate) break;
  }
  assert(foundAlternate, "Must accept a genuine alternative voicing for " + mode);
}
console.log("Passed: original and alternative SATB voicing, given-note changes, bad rhythm, wrong cadence, invalid ties and malformed notation (both modes).");
