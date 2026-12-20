import assert from "node:assert/strict";
import test from "node:test";
import { exerciseAnswer, exerciseDegrees, isInKey, makeEarTraining, tonalKeyPool, type ChordQuality, type EarSettings } from "../lib/ear-training-modes";
import { earSequenceAudio, gradeEarSequence, parseChordAnswer, sequenceLengths, splitEarSequence, type ChordNames } from "../lib/ear-training-sequence";
const random = () => .404;
const exact = { max:7, sign:"both", mode:"both", keyId:"major:Cb" } as const;
const globalNames: ChordNames = {
  lv:{ major:"Mažora trijskanis",minor:"Minora trijskanis" } as Record<ChordQuality,string>,
  en:{ major:"Major triad",minor:"Minor triad" } as Record<ChordQuality,string>,
  ru:{ major:"Мажорное трезвучие",minor:"Минорное трезвучие" } as Record<ChordQuality,string>,
};
const combinations = (["free","tonal"] as const).flatMap(context => [
  ...(["easy","medium","hard"] as const).map(level => ({subject:"intervals",context,level,tonal:exact} as const)),
  ...(["easy","hard","expert"] as const).map(level => ({subject:"chords",context,level,tonal:exact} as const)),
]) satisfies EarSettings[];

test("all four sequence combinations, each level and size, consume only played tasks", () => {
  for (const settings of combinations) for(const length of sequenceLengths) {
    let calls=0;
    const target=tonalKeyPool().find(key=>key.id===exact.keyId)!;
    const blocked=()=>assert.fail("Wrong source deck consumed");
    const tasks=makeEarTraining(settings,random,
      settings.subject==="intervals"&&settings.context==="free"?()=>{calls++;return 60;}:blocked,
      settings.subject==="intervals"&&settings.context==="tonal"?(key,size,descending)=>{
        calls++; assert.equal(key.id,target.id);
        for(let low=48;low<72;low++)if(isInKey(low,key)&&isInKey(low+size,key)) return descending?[low+size,low]:[low,low+size];
        return undefined;
      }:blocked,
      settings.subject==="chords"?(quality,key)=>{
        calls++; const root=makeEarTraining(settings,random).find(task=>task.kind==="chord"&&task.chord===quality);
        assert.ok(root?.kind==="chord");
        assert.equal(root.key?.id,key?.id);
        return root.root;
      }:blocked,length);
    assert.equal(calls,length);
    assert.equal(tasks.length,length);
    assert.ok(tasks.every(task=>task.key?.id===(settings.context==="tonal"?target.id:undefined)));
    for(let i=1;i<tasks.length;i++)assert.notEqual(exerciseAnswer(tasks[i]),exerciseAnswer(tasks[i-1]));
    for(const task of tasks) {
      if(task.key) {
        assert.ok(task.notes.every(note=>isInKey(note,target)));
        assert.ok(exerciseDegrees(task).every(step=>step>=1&&step<=7));
      }
      if(task.kind==="chord"&&settings.level!=="hard") assert.equal(task.inversion,0);
    }
    const audio=earSequenceAudio(tasks);
    assert.deepEqual(audio,earSequenceAudio(tasks));
    assert.equal(audio.length,(settings.context==="tonal"?4:0)+length*(settings.subject==="intervals"?2:1));
    const cadence=settings.context==="tonal"?4:0;
    const gap=settings.subject==="intervals"?2:1;
    for(let i=0;i<tasks.length-1;i++){
      const left = audio[cadence+(i+1)*gap-1], right=audio[cadence+(i+1)*gap];
      assert.ok(right.at >= left.at+left.duration+.59);
    }
    const played=audio.slice(cadence);
    assert.deepEqual(played.flatMap(group=>group.notes),tasks.flatMap(task=>task.notes));
  }
});

test("one ordered answer submission preserves number positions and refuses gaps", () => {
  const tasks=[
    {kind:"interval", interval:4, notes:[60,64], key:null},
    {kind:"interval", interval:3, notes:[60,63], key:null},
    {kind:"interval", interval:7, notes:[60,67], key:null},
  ] as const;
  assert.deepEqual(splitEarSequence("1. M3\n2) m3; 3. P5"),["M3","m3","P5"]);
  assert.deepEqual(gradeEarSequence(tasks,"1. M3\n2) m3; 3. P5","intervals",globalNames)?.map(row=>row.correct),[true,true,true]);
  assert.deepEqual(gradeEarSequence(tasks,"m3; M3; nonsense","intervals",globalNames)?.map(row=>row.correct),[false,false,false]);
  for (const bad of ["M3; P5", "M3; m3; P5; m3", "M3;;P5", "M3\n\nP5\nM3", "2. M3; 1. m3; 3. P5"]) assert.equal(gradeEarSequence(tasks,bad,"intervals",globalNames),null);
});

test("localized chord names and unambiguous symbols grade without confusing m7 and M7", () => {
  assert.equal(parseChordAnswer("MAZORA TRIJSKANIS",globalNames),"major");
  assert.equal(parseChordAnswer("минорное трезвучие",globalNames),"minor");
  assert.equal(parseChordAnswer("m7",globalNames),"minor7");
  assert.equal(parseChordAnswer("M7",globalNames),"major7");
  assert.equal(parseChordAnswer("m7♭5",globalNames),"halfDiminished7");
  assert.equal(parseChordAnswer("ø7",globalNames),"halfDiminished7");
  assert.equal(parseChordAnswer("53",globalNames),undefined);
  assert.equal(parseChordAnswer("used to be minor",globalNames),undefined);
});

test("Maestro school chord shorthand preserves case and excludes ambiguous symbols", () => {
  const aliases = {
    M53: "major", m53: "minor", pm53: "diminished", pl53: "augmented",
    mM7: "dominant7", lM7: "major7", mm7: "minor7", lm7: "minorMajor7",
  } as const;
  for (const [shorthand, expected] of Object.entries(aliases)) assert.equal(parseChordAnswer(shorthand, globalNames), expected);
  for (const shorthand of ["MM7", "PL53", "D7", "plM7", "plm7", "pmM7", "pmm7"]) assert.equal(parseChordAnswer(shorthand, globalNames), undefined);
});
