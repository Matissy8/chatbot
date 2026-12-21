import assert from "node:assert/strict";
import { composeCheckedPeriod } from "../lib/music/period-composer";
import { canConfirmPhotoDraft, canEvaluateHarmonization, isStudentPhotoType, matchesStudentPhoto, normalizePhotoDraft } from "../lib/music/student-photo-draft";
import { encodeVoice, HARMONIZATION_VOICES, reviewStudentHarmonization, type StudentScore } from "../lib/music/student-harmonization";

const task = { mode: "soprano_only", keyNameLv: "C-dur", timeSignature: "4/4", lengthBars: 8, cadenceType: "authentic", includeSeventhChords: false } as const;
const given = composeCheckedPeriod(task);
const full = composeCheckedPeriod({ ...task, mode: "satb_period" });
assert(given && full);
const generated: { measures: Array<{ bar: number } & StudentScore> } = {
  measures: full.measures.map((_, i) => ({
    bar: i + 1,
    ...(Object.fromEntries(HARMONIZATION_VOICES.map(v => [v, encodeVoice(full, v).split("\n")[i]])) as StudentScore),
  })),
};
const draft = normalizePhotoDraft(generated, 8);
assert(canConfirmPhotoDraft(draft.lines));
assert(!canEvaluateHarmonization(draft.lines, { busy: false, hasPhotoDraft: true, confirmed: false }));
assert(!canEvaluateHarmonization(draft.lines, { busy: true, hasPhotoDraft: true, confirmed: true }));
assert(canEvaluateHarmonization(draft.lines, { busy: false, hasPhotoDraft: true, confirmed: true }));
assert.deepEqual(draft.uncertain, []);
assert.deepEqual(reviewStudentHarmonization(given, task, draft.lines).errors, []);

const blurred = structuredClone(generated);
blurred.measures[0].alto = "?";
blurred.measures[2].bass = "unreadable";
blurred.measures.splice(6, 1);
const result = normalizePhotoDraft(blurred, 8);
assert.equal(result.uncertain.length, 6);
assert.equal(result.lines.alto.split("\n")[0], "?");
assert.equal(result.lines.bass.split("\n")[2], "?");
assert.equal(result.lines.soprano.split("\n")[6], "?");
assert(!canEvaluateHarmonization(result.lines, { busy: false, hasPhotoDraft: true, confirmed: true }));
assert(!canConfirmPhotoDraft(result.lines), "blurred cells may not be marked ready to confirm");
assert.throws(() => reviewStudentHarmonization(given, task, result.lines), /nederīgs/);
for (const { voice, bar } of result.uncertain) {
  const values = result.lines[voice].split("\n");
  values[bar - 1] = draft.lines[voice].split("\n")[bar - 1];
  result.lines[voice] = values.join("\n");
}
assert(canConfirmPhotoDraft(result.lines));
assert.deepEqual(reviewStudentHarmonization(given, task, result.lines).errors, []);
assert.throws(() => normalizePhotoDraft({ measures: [] }, 8), /Nevienu takti/);
assert.throws(() => normalizePhotoDraft({ measures: [{ bar: 2 }, { bar: 2 }] }, 8), /numerāciju/);
assert.throws(() => normalizePhotoDraft({ measures: [{ bar: 9 }] }, 8), /numerāciju/);
assert(!isStudentPhotoType("image/svg+xml"));
assert(!matchesStudentPhoto("image/jpeg", new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])));
assert(matchesStudentPhoto("image/png", new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])));
console.log("Passed: structural photo draft, explicit unreadable bars, repair then review, missing/duplicate bar guards, format checks.");
