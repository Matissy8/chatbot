import assert from "node:assert/strict";
import { composeCheckedPeriod } from "../lib/music/period-composer";
import { validateMusicalPeriod } from "../lib/music/harmony-validator";
import { generateValidatedPeriod, PeriodStageUnavailableError } from "../lib/music/period-generator";
import { PERIOD_STAGES } from "../lib/music/period-stages";
import { DURATION_TICKS, PERIOD_KEY_OPTIONS, toMidi, type PeriodStage } from "../lib/music/period-types";

const voices = ["bass", "tenor", "alto", "soprano"] as const;
let count = 0;
for (const stage of [1, 2, 3, 4] as const) {
  for (const keyNameLv of PERIOD_KEY_OPTIONS) {
    for (const vary of [false, true]) {
      const score = composeCheckedPeriod({ mode: "satb_period", keyNameLv, generationStage: stage }, vary);
      assert(score, `Could not generate key ${keyNameLv}, stage ${stage}`);
      assert.equal(score.lengthBars, PERIOD_STAGES[stage].bars);
      assert.equal(score.timeSignature, "4/4");
      assert.deepEqual(validateMusicalPeriod(score).errors, []);
      const bass = score.measures.flatMap(m => m.bass ?? []);
      const durations = new Set(bass.map(n => n.duration));
      const functions = new Set(bass.map(n => n.harmonicFunction));
      if (stage === 2) assert.deepEqual([...durations], ["8"]); else assert.equal(durations.size, 8);
      if (stage === 1) assert.deepEqual([...functions].filter(f => /II|DD|7/.test(f ?? "")), []);
      if (stage >= 2) {
        assert.equal(bass.length, 64);
        assert(functions.has("II6/5") && functions.has("DD7"));
        const signatures: string[] = [];
        for (const m of score.measures) {
          let tick = 0;
          for (const bassNote of m.bass!) {
            const chord = voices.map(voice => {
              let offset = 0;
              const note = m[voice]!.find(n => {
                offset += DURATION_TICKS[n.duration];
                return offset > tick;
              });
              assert(note);
              return toMidi(note);
            });
            signatures.push(chord.join());
            tick += DURATION_TICKS[bassNote.duration];
          }
        }
        assert.equal(new Set(signatures).size, 64);
      }
      if (stage === 4) {
        assert(["D6/5", "D4/3", "D2"].every(label => functions.has(label)));
        for (const voice of ["soprano", "alto"] as const) assert(score.measures.some(m => m[voice]!.length > m.bass!.length));
      }
      count++;
    }
  }
}
async function checkStageAPIResult() {
  const calls = await Promise.all(([1, 2, 3, 4] satisfies PeriodStage[]).flatMap(generationStage =>
    (["bass_only", "soprano_only"] as const).map(async mode => {
      const result = await generateValidatedPeriod({ mode, generationStage }, undefined);
      assert(result.validation.isValid);
      assert.equal(result.period.generationStage, generationStage);
      for (const m of result.period.measures) assert.deepEqual(Object.keys(m).filter(k => ["bass", "tenor", "alto", "soprano"].includes(k)), [mode === "bass_only" ? "bass" : "soprano"]);
    })));
  await assert.rejects(() => generateValidatedPeriod({ mode: "satb_period", generationStage: 1, customPrompt: "Frīģiskais tetrahords basā" }, undefined), PeriodStageUnavailableError);
  console.log(`${count} full SATB stage cases and ${calls.length} projected API exercise cases passed.`);
}
void checkStageAPIResult().catch(error => { console.error(error); process.exitCode = 1; });
