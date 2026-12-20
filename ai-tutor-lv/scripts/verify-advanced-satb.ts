import assert from "node:assert/strict";
import { composeCheckedPeriod } from "../lib/music/period-composer";
import { checkRequestedPeriodConditions, validateMusicalPeriod } from "../lib/music/harmony-validator";
import { readPeriodConditions } from "../lib/music/period-conditions";
import { generateValidatedPeriod } from "../lib/music/period-generator";
import { projectPeriod } from "../lib/music/period-projection";
import { PERIOD_KEY_OPTIONS, getScaleTonicPitchClass, toMidi, type PeriodRequirements } from "../lib/music/period-types";

const base = { mode: "satb_period", level: "high_school", includeSeventhChords: true } as const;
const requests: PeriodRequirements[] = [];
for (const keyNameLv of PERIOD_KEY_OPTIONS)
  for (const lengthBars of [8, 16] as const)
    for (const timeSignature of ["2/4", "3/4", "4/4", "3/8", "6/8"] as const)
      for (const cadenceType of ["authentic", "plagal", "deceptive"] as const)
        for (const includeSeventhChords of [true, false])
          requests.push({ ...base, keyNameLv, timeSignature, lengthBars, cadenceType, includeSeventhChords });

let tested = 0;
let doubleDominant = 0;
const failed: PeriodRequirements[] = [];
for (const request of requests) {
  const full = composeCheckedPeriod(request);
  if (!full) { failed.push(request); continue; }
  const allBass = full.measures.flatMap(m => m.bass ?? []);
  assert(allBass.some(n => n.harmonicFunction === (request.includeSeventhChords ? "II6/5" : "II6")));
  assert(allBass.some(n => n.harmonicFunction === "K6/4"));
  const ddIndex = allBass.findIndex(n => n.harmonicFunction === (request.includeSeventhChords ? "DD7" : "DD"));
  if (ddIndex >= 0) {
    doubleDominant++;
    assert.equal(allBass[ddIndex + 1]?.harmonicFunction, "D");
    const { tonicPc } = getScaleTonicPitchClass(full.vexflowKeySignature);
    for (const voice of ["bass", "tenor", "alto", "soprano"] as const) {
      const notes = full.measures.flatMap(measure => measure[voice] ?? []);
      const prev = toMidi(notes[ddIndex]);
      const next = toMidi(notes[ddIndex + 1]);
      const degree = (prev - tonicPc + 120) % 12;
      if (degree === 6) assert.equal(next - prev, 1);
      if (degree === 0 && request.includeSeventhChords) assert.equal(next - prev, -1);
    }
  }
  assert(full.measures.filter(m => (m.bass?.length ?? 0) > 1).length >= 2);
  assert.deepEqual(validateMusicalPeriod(full, request).errors, []);
  assert.deepEqual(checkRequestedPeriodConditions(full, request, readPeriodConditions(request)), []);
  tested++;
}
console.log(`${tested}/${requests.length} advanced SATB combinations passed; ${doubleDominant} with secondary dominant`);
assert(doubleDominant >= requests.length * 0.75);
if (failed.length) console.log(failed.slice(0, 6), Object.fromEntries([...Map.groupBy(failed, r => [r.keyNameLv, r.cadenceType, r.includeSeventhChords].slice(1).join()).entries()].map(([key, vals]) => [key, vals.length])));
assert.equal(failed.length, 0);

async function checkProjections() {
  const request = { ...base, keyNameLv: "a-moll", lengthBars: 16, customPrompt: "Frīģiskais tetrahords basā, vidū puskadence, beigās pilnā autentiskā kadence" } as const;
  const full = composeCheckedPeriod(request)!;
  assert(full);
  for (const mode of ["bass_only", "soprano_only"] as const) {
    const result = await generateValidatedPeriod({ ...request, mode }, undefined);
    assert(result.validation.isValid);
    assert.equal(result.period.mode, mode);
    const voice = mode === "bass_only" ? "bass" : "soprano";
    const projected = projectPeriod(full, mode);
    const voiceProps = ["bass", "tenor", "alto", "soprano"];
    for (const [i, m] of projected.measures.entries()) {
      assert.deepEqual(Object.keys(m).filter(k => voiceProps.includes(k)), [voice]);
      assert.deepEqual(m[voice]?.map(n => [n.step, n.accidental, n.octave, n.duration]), full.measures[i][voice]?.map(n => [n.step, n.accidental, n.octave, n.duration]));
    }
    assert(result.period.measures.every(m => Object.keys(m).filter(k => voiceProps.includes(k)).join() === voice));
    assert(result.period.measures.every(m => m[voice]?.length));
    if (mode === "bass_only") assert(result.period.measures.every(m => m.bass?.every(n => n.harmonicFunction && n.figuredBass)));
    else assert(result.period.measures.every(m => m.soprano?.every(n => !n.harmonicFunction && !n.figuredBass)));
  }
  console.log("Both solo modes derive from checked SATB; the response contains no hidden voices.");
}

void checkProjections().catch(error => { console.error(error); process.exitCode = 1; });
