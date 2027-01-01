import assert from "node:assert/strict";
import { planRhythm,scoreRhythm,tapPatternsForLesson } from "../lib/learning-path-rhythm";
const patterns=tapPatternsForLesson("solfedzo:rhythm-notes");
const p=planRhythm(patterns[0],60);assert.deepEqual(p.expected,[0,1000,1500,3000]);assert.equal(p.duration,4000);
const all=scoreRhythm(p.expected,p.expected,p.tolerance);assert.equal(all.matched,4);assert.equal(all.missed,0);assert.equal(all.extra,0);
const rest=scoreRhythm(p.expected,[0,1000,1500,2000,3000],p.tolerance);assert.equal(rest.matched,4);assert.equal(rest.extra,1);
const miss=scoreRhythm(p.expected,[0,1500,3000],p.tolerance);assert.equal(miss.missed,1);assert.equal(miss.extra,0);
const jitter=scoreRhythm(p.expected,[50,960,1580,3080],p.tolerance);assert.equal(jitter.matched,4);assert.equal(jitter.meanError,63);
assert.equal(scoreRhythm([0,100],[50],100).matched,1);
assert.equal(scoreRhythm([0],[p.tolerance],p.tolerance).matched,1);
assert.equal(scoreRhythm([0],[p.tolerance+1],p.tolerance).matched,0);
assert.deepEqual(planRhythm(patterns[1],60).expected,[0,1500,2000]);assert.deepEqual(planRhythm(patterns[2],60).expected,[1000,2000,2500,3000]);
for(const id of ["solfedzo:pulse","solfedzo:simple-meter","solfedzo:rhythm-notes"])for(const pattern of tapPatternsForLesson(id))for(const bpm of [60,75,90]){const plan=planRhythm(pattern,bpm);assert.equal(scoreRhythm(plan.expected,plan.expected,plan.tolerance).matched,plan.expected.length);}
assert.throws(()=>scoreRhythm([0],[1,0],100));assert.throws(()=>planRhythm(patterns[0],0));
console.log("Rhythm preview: exact, jittered, missed, extra/rest, boundary, duplicate and 21 pattern/tempo fixtures passed.");
