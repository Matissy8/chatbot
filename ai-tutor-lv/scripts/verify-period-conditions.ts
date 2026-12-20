import assert from "node:assert/strict";
import { checkRequestedPeriodConditions, validateMusicalPeriod } from "../lib/music/harmony-validator";
import { composeCheckedPeriod } from "../lib/music/period-composer";
import { containsPhrygianTetrachord, readPeriodConditions } from "../lib/music/period-conditions";
import { KEY_SIGNATURE_ACCIDENTALS, mapLatvianKeyToVexFlow, PERIOD_KEY_OPTIONS, type PeriodRequirements } from "../lib/music/period-types";
import { createSatbStudyExample } from "../lib/music/satb-study-example";

const baseline = { mode: "satb_period", keyNameLv: "C-dur", timeSignature: "4/4", lengthBars: 8, cadenceType: "authentic", level: "intermediate", includeSeventhChords: true } as const;
assert.equal(PERIOD_KEY_OPTIONS.length, 30);
assert.equal(new Set(PERIOD_KEY_OPTIONS.map(key => mapLatvianKeyToVexFlow(key))).size, 30);
assert.equal(Object.keys(KEY_SIGNATURE_ACCIDENTALS.Cb).length, 7);
assert.equal(Object.keys(KEY_SIGNATURE_ACCIDENTALS["C#"]).length, 7);
assert.equal(readPeriodConditions({ ...baseline, customPrompt: "Pievieno frīģisko tetrahordu basā, vidū puskadence, beigās autentiska kadence." }).hasOtherText, false);
assert.equal(readPeriodConditions({ ...baseline, customPrompt: "pirma teikuma beigas autentiska kadence" }).middle, "authentic");
assert.equal(readPeriodConditions({ ...baseline, customPrompt: "Vidū pārtrauktā kadence, beigās plagālā kadence" }).final, "plagal");
assert.equal(readPeriodConditions({ ...baseline, customPrompt: "Vidū puskadence un pievieno neapoliešu sekstakordu" }).hasOtherText, true);

const baselineScore = createSatbStudyExample();
assert.deepEqual(checkRequestedPeriodConditions(baselineScore, baseline, readPeriodConditions(baseline)), []);
const mislabeled = structuredClone(baselineScore);
mislabeled.measures[3].tenor![0].step = "G"; // Cadence label still claims D, but the third is gone.
assert(checkRequestedPeriodConditions(mislabeled, baseline, readPeriodConditions(baseline)).some(issue => issue.code === "REQUESTED_MID_CADENCE"));
const silentEnd = structuredClone(baselineScore);
silentEnd.measures[7].soprano!.at(-1)!.isRest = true;
assert(checkRequestedPeriodConditions(silentEnd, baseline, readPeriodConditions(baseline)).some(issue => issue.code === "REQUESTED_FINAL_CADENCE"));
const tetrachordReq = { ...baseline, customPrompt: "frīģiskais tetrahords basā, vidū puskadence, beigās autentiskā kadence" };
assert(checkRequestedPeriodConditions(baselineScore, tetrachordReq, readPeriodConditions(tetrachordReq)).some(issue => issue.code === "PHRYGIAN_TETRACHORD"));
assert(!composeCheckedPeriod({ ...baseline, customPrompt: "iekļauj neapoliešu sekstakordu" }));

const cases: PeriodRequirements[] = [];
for (const keyNameLv of PERIOD_KEY_OPTIONS) {
  for (const mode of ["satb_period", "bass_only", "soprano_only"] as const) {
    for (const timeSignature of ["2/4", "3/4", "4/4", "3/8", "6/8"] as const) {
      for (const lengthBars of [8, 16] as const) {
        cases.push({ ...baseline, keyNameLv, mode, timeSignature, lengthBars });
      }
    }
  }
  for (const lengthBars of [8, 16] as const) {
    for (const cadenceType of ["authentic", "plagal", "deceptive"] as const) {
      cases.push({ ...baseline, keyNameLv, lengthBars, cadenceType, customPrompt: "frīģiskais tetrahords basā, vidū puskadence" });
      cases.push({ ...baseline, keyNameLv, lengthBars, cadenceType, customPrompt: "frīģiskais tetrahords basā, vidū autentiska kadence" });
      cases.push({ ...baseline, keyNameLv, lengthBars, cadenceType, includeSeventhChords: false });
    }
  }
}
let generated = 0;
const failed: PeriodRequirements[] = [];
for (const req of cases) {
  const score = composeCheckedPeriod(req);
  if (!score) {
    failed.push(req);
    continue;
  }
  assert.equal(score.measures.length, req.lengthBars);
  assert.deepEqual(validateMusicalPeriod(score, req).errors, []);
  assert.deepEqual(checkRequestedPeriodConditions(score, req, readPeriodConditions(req)), []);
  if (readPeriodConditions(req).tetrachord) {
    assert(containsPhrygianTetrachord(score.measures.flatMap(m => m.bass ?? [])));
  }
  generated++;
}
console.log(`${generated}/${cases.length} generation cases passed`);
if (failed.length) { console.log(failed.slice(0, 3)); console.log(Object.fromEntries(Map.groupBy(failed, r => [r.mode, r.lengthBars, r.cadenceType, r.customPrompt ? (r.customPrompt.includes("autentiska") ? "tet+authMid" : "tet+half") : "", r.includeSeventhChords].join("|")).entries().map(([k, v]) => [k, v.length]))); }
assert.equal(failed.length, 0);
