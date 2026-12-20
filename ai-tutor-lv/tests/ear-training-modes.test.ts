import assert from "node:assert/strict";
import test from "node:test";
import {
  exerciseDegrees, tonalKeyPool, createAtonalIntervalTranspositions, createChordRootTranspositions, createTonalIntervalTranspositions, chordNotes, chordVoicings, earDemo, exerciseAnswer, exerciseAudio,
  isInKey, makeEarTraining, makeMistakeTraining, missedEarExercises, tonicCadence, trainingOptions, type EarSettings,
} from "../lib/ear-training-modes";
import { answerRound, finishRound, freshRound, retryRound, scoreTraining } from "../lib/ear-training";

const rng = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const mod = (midi: number) => ((midi % 12) + 12) % 12;

test("all eight configurations are balanced, provide honest tonal context and have no immediate duplicate", () => {
  for (const level of ["easy", "hard"] as const) {
    for (const subject of ["intervals", "chords"] as const) {
      for (const context of ["tonal", "free"] as const) {
        const settings = { level, subject, context };
        for (const random of [() => 0, () => .99999, ...Array.from({ length: 60 }, (_, i) => rng(i+1))]) {
          const deck = makeEarTraining(settings, random);
          const once = subject === "intervals";
          const expectedBank = trainingOptions(settings, deck[0].key);
          assert.equal(deck.length, expectedBank.length * (once ? 1 : 2));
          if (context === "tonal") assert.equal(new Set(deck.map(task => task.key?.id)).size, 1);
          assert.ok(expectedBank.every(entry => deck.filter(t => exerciseAnswer(t) === entry).length === (once ? 1 : 2)));
          for (const [i, task] of deck.entries()) {
            if (i > 0) assert.notEqual(exerciseAnswer(deck[i - 1]), exerciseAnswer(task));
            assert.equal(!!task.key, context === "tonal");
            const events = exerciseAudio(task);
            assert.equal(events.length, (task.key ? 4 : 0) + (subject === "intervals" ? 2 : 1));
            const offset = task.key ? 4 : 0;
            assert.equal(events[offset].at, task.key ? 2.05 : 0);
            if (task.kind === "interval") {
              assert.equal(Math.abs(task.notes[1] - task.notes[0]), task.interval);
              if (level === "easy") assert.ok(task.notes[0] <= task.notes[1]);
              if (task.key) assert.ok(task.notes.every(n => isInKey(n, task.key!)));
            } else {
              assert.deepEqual(task.notes, chordNotes(task.root, task.chord, task.inversion));
              assert.deepEqual(task.notes.map(n => mod(n-task.root)).toSorted((a,b) => a-b), chordVoicings[task.chord]);
              assert.ok(task.notes.every((n, i) => i === 0 || n > task.notes[i - 1]));
              assert.ok(task.notes.length === 3 || task.notes.length === 4);
              if (level === "easy") assert.equal(task.inversion, 0);
              if (task.key && task.chord === "dominant7") assert.equal(exerciseDegrees(task)[0], task.key.mode === "minor" ? 7 : 5);
              if (task.key && task.chord === "augmented") assert.equal(task.key.mode, "minor");
              if (task.key) {
                const expected = task.key.mode === "minor" ? [[0,2,3,5,7,8,10],[0,2,3,5,7,8,11]] : [[0,2,4,5,7,9,11]];
                assert.ok(expected.some(scale => task.notes.every(n => scale.includes(mod(n-task.key!.tonic)))));
              }
            }
          }
        }
      }
    }
  }
});

test("major and natural minor cadences contain only key-signature notes and begin/end on tonic", () => {
  for (const key of tonalKeyPool()) {
    assert.ok(key);
    const cadence = tonicCadence(key);
    assert.deepEqual(cadence[0], cadence[3]);
    assert.deepEqual(cadence[2].map(n => mod(n-(key.tonic+7))).toSorted((a,b) => a-b), [0,key.mode === "major" ? 4 : 3,7]);
    assert.ok(cadence.flat().every(note => isInKey(note,key)));
  }
});

test("audio comparison shares the key once and preserves the actual chord construction", () => {
  const settings = { level: "hard", subject: "chords", context: "tonal" } satisfies EarSettings;
  const chord = makeEarTraining(settings, rng(124)).find(c => c.kind === "chord" && c.chord !== "minor")!;
  assert.ok(chord.kind === "chord");
  const events = exerciseAudio(chord,"minor");
  assert.equal(events.length, 6);
  assert.deepEqual(events[4].notes, chordNotes(chord.root, "minor", chord.inversion));
  assert.deepEqual(events[5].notes, chord.notes);
  assert.ok(events[5].at > events[4].at + events[4].duration);
  assert.equal(exerciseAudio(earDemo({ ...settings, context:"free" })).length, 1);
});

test("a chord answer corrected on retry remains incorrect in the first answer tally", () => {
  const wrong = answerRound(freshRound, "minor", "major");
  assert.deepEqual(scoreTraining([finishRound(answerRound(retryRound(wrong),"minor","minor"),"minor")!]), {
    firstCorrect: 0, firstIncorrect: 1, corrected: 1,
  });
});


test("mistake review keeps exactly the original missed exercises, even if corrected on retry", () => {
  for (const settings of [
    { subject: "chords", context: "tonal", level: "hard" },
    { subject: "intervals", context: "free", level: "easy" },
  ] as const satisfies readonly EarSettings[]) {
    const [first, second, third, fourth] = makeEarTraining(settings, rng(18));
    const exercises = [first, second, third, fourth];
    const results = [first, second, third].map((exercise, index) => {
      const expected = exerciseAnswer(exercise);
      const wrong = trainingOptions(settings).find(option => option !== expected)!;
      const attempt = answerRound(freshRound, expected, index === 1 ? expected : wrong);
      return finishRound(index === 2 ? answerRound(retryRound(attempt), expected, expected) : attempt, expected)!;
    });
    const review = missedEarExercises(exercises, results);
    assert.deepEqual(review, [first, third]);
    assert.equal(review[0], first);
    assert.deepEqual(exerciseAudio(review[1]), exerciseAudio(third));
    assert.deepEqual(scoreTraining(results), { firstCorrect: 1, firstIncorrect: 2, corrected: 1 });
    assert.deepEqual(missedEarExercises([second], [results[1]]), []);
  }
});

test("short mistake practice offers 0–3 genuinely new sounds without changing results", () => {
  for (const context of ["tonal", "free"] as const) {
    for (const level of ["easy", "hard"] as const) {
      for (const subject of ["chords", "intervals"] as const) {
        const settings = { context, level, subject };
        for (const errors of [0, 1, 2, 6]) {
          const deck = makeEarTraining(settings, rng(118));
          const results = deck.map((task, index) => {
            const correct = exerciseAnswer(task);
            const wrong = trainingOptions(settings).find(option => option !== correct)!;
            const answer = answerRound(freshRound, correct, index < errors ? wrong : correct);
            return finishRound(index === 0 && errors > 0 ? answerRound(retryRound(answer), correct, correct) : answer, correct)!;
          });
          const snapshot = structuredClone({ deck, results });
          const practice = makeMistakeTraining(deck, results, rng(421));
          assert.equal(practice.length, Math.min(3, errors));
          assert.deepEqual({ deck, results }, snapshot);
          const notes = new Set(deck.map(task => task.notes.join(",")));
          for (const [i, task] of practice.entries()) {
            const original = deck[i];
            assert.equal(!!task.key, !!original.key);
            assert.equal(exerciseAnswer(task), exerciseAnswer(original));
            assert.ok(trainingOptions(settings).includes(exerciseAnswer(task)));
            assert.ok(!notes.has(task.notes.join(",")));
            notes.add(task.notes.join(","));
            if (task.kind === "interval" && original.kind === "interval") {
              assert.equal(Math.sign(task.notes[1] - task.notes[0]), Math.sign(original.notes[1] - original.notes[0]));
              assert.equal(Math.abs(task.notes[1] - task.notes[0]), task.interval);
              if (task.key) assert.ok(task.notes.every(pitch => isInKey(pitch, task.key!)));
            } else if (task.kind === "chord" && original.kind === "chord") {
              assert.equal(task.inversion, original.inversion);
              assert.deepEqual(task.notes, chordNotes(task.root, task.chord, task.inversion));
              if (task.key && task.chord === "dominant7") assert.equal(exerciseDegrees(task)[0], task.key.mode === "minor" ? 7 : 5);
            } else assert.fail("Mistake subject changed");
          }
        }
      }
    }
  }
});

test("mixed interval/chord input keeps each error's own subject and can omit unavailable variants", () => {
  const intervalSettings = { level: "hard", subject: "intervals", context: "tonal" } as const;
  const chordSettings = { level: "easy", subject: "chords", context: "free" } as const;
  const interval = makeEarTraining(intervalSettings, rng(61))[0];
  const chord = makeEarTraining(chordSettings, rng(62))[0];
  const deck = [interval, chord];
  const results = deck.map(task => {
    const expected = exerciseAnswer(task);
    const wrong = typeof expected === "number" ? (expected === 3 ? 4 : 3) : (expected === "major" ? "minor" : "major");
    return finishRound(answerRound(freshRound, expected, wrong), expected)!;
  });
  assert.deepEqual(makeMistakeTraining(deck, results, rng(63)).map(t => t.kind), ["interval","chord"]);

  assert.ok(chord.kind === "chord");
  const pool = Array.from({ length: 17 }, (_, i) => ({
    ...chord, root: 49 + i, notes: chordNotes(49 + i, chord.chord, chord.inversion),
  }));
  assert.deepEqual(makeMistakeTraining(pool, [results[1]]), []);
});

test("hard tonal and free decks can review prīma and decīma with new audible notes", () => {
  for (const context of ["tonal", "free"] as const) {
    for (let seed = 1; seed <= 50; seed++) {
      const settings = { level: "hard", subject: "intervals", context } as const;
      const source = makeEarTraining(settings, rng(seed));
      const results = source.map(task => {
        const answer = exerciseAnswer(task);
        const first = answer === 0 ? 1 : answer === 16 ? 0 : answer;
        return finishRound(answerRound(freshRound, answer, first), answer)!;
      });
      const review = makeMistakeTraining(source, results, rng(seed + 100));
      assert.deepEqual(review.map(exerciseAnswer).sort(), [0, 16]);
      for (const task of review) {
        assert.ok(task.kind === "interval");
        const original = source.find(candidate => exerciseAnswer(candidate) === task.interval);
        assert.ok(original?.kind === "interval");
        assert.ok(!source.some(candidate => candidate.notes.join() === task.notes.join()));
        assert.equal(Math.abs(task.notes[1]-task.notes[0]), task.interval);
        assert.equal(Math.sign(task.notes[1]-task.notes[0]), Math.sign(original.notes[1]-original.notes[0]));
        if (context === "tonal") assert.ok(task.key && task.notes.every(note => isInKey(note, task.key!)));
        else assert.equal(task.key, null);
        const audio = exerciseAudio(task);
        assert.deepEqual(audio.slice(-2).map(event => event.notes[0]), task.notes);
        assert.notEqual(audio.at(-1)?.at, audio.at(-2)?.at);
      }
    }
  }
});

test("medium tonal and free modes each produce all thirteen sizes once", () => {
  for (const context of ["tonal", "free"] as const) {
    const settings = { subject: "intervals", level: "medium", context } as const;
    for (let seed = 0; seed < 100; seed++) {
      const tasks = makeEarTraining(settings, rng(seed));
      assert.deepEqual(tasks.map(exerciseAnswer).sort((a,b) => Number(a) - Number(b)), Array.from({ length: 13 }, (_, n) => n));
      for (const task of tasks) {
        assert.ok(task.kind === "interval");
        assert.equal(!!task.key, context === "tonal");
        if (task.key) assert.ok(task.notes.every(note => isInKey(note, task.key!)));
      }
    }
  }
});

test("Expert presents exactly four root-position triads and eight distinct seventh chord formulas", () => {
  const settings = { subject: "chords", context: "free", level: "expert" } as const;
  const formulas = ["0,4,7","0,3,7","0,3,6","0,4,8","0,4,7,10","0,4,7,11","0,3,7,10","0,3,7,11","0,4,8,10","0,4,8,11","0,3,6,10","0,3,6,9"].sort();
  for (const random of [() => 0, () => .99999, ...Array.from({ length: 60 }, (_, i) => rng(i+1))]) {
    const deck = makeEarTraining(settings, random);
    assert.deepEqual(new Set(deck.map(exerciseAnswer)), new Set(trainingOptions(settings)));
    assert.equal(deck.length, 12);
    assert.equal(deck.filter(e => e.notes.length === 3).length, 4);
    assert.deepEqual(deck.map(e => e.notes.map(n => n - e.notes[0]).join(",")).sort(), formulas);
    for (const e of deck) {
      assert.equal(e.kind, "chord");
      if (e.kind !== "chord") throw new Error("not a chord");
      assert.equal(e.notes[0], e.root);
      assert.equal(e.inversion, 0);
      assert.equal(e.key, null);
      assert.equal(exerciseAudio(e).length, 1);
    }
  }
});

test("filters include thirty accurately spelled keys; zero remains tonal and seven is selectable on either side", () => {
  assert.equal(tonalKeyPool().length, 30);
  assert.deepEqual(tonalKeyPool({ max: 0, sign: "flat", mode: "both" }).map(key => key.name), ["C-dur","a-moll"]);
  assert.equal(tonalKeyPool({ max: 3, sign: "flat", mode: "minor" }).length, 4);
  for (const key of tonalKeyPool()) {
    const sign = key.signature < 0 ? "flat" : "sharp";
    for (const subject of ["chords","intervals"] as const) {
      const tonal = { max: Math.abs(key.signature), sign, mode: key.mode, keyId: key.id } as const;
      const settings = subject === "chords" ? { subject, context: "tonal", level: "expert", tonal } as const : { subject, context: "tonal", level: "hard", tonal } as const;
      const deck = makeEarTraining(settings, rng(18));
      const demo = earDemo(settings);
      assert.equal(demo.key?.id, key.id);
      assert.equal(exerciseAudio(demo).length, subject === "intervals" ? 6 : 5);
      assert.ok(deck.every(task => task.key?.id === key.id && task.notes.every(note => isInKey(note, key))));
      assert.ok(deck.every(task => exerciseDegrees(task).every(step => step >= 1 && step <= 7)));
      assert.equal(deck.length, trainingOptions(settings,key).length);
      assert.ok(deck.every(task => task.kind === "interval" || task.inversion === 0));
      const results = deck.map(task => finishRound(answerRound(freshRound, exerciseAnswer(task), "unrecognized"), exerciseAnswer(task))!);
      assert.ok(makeMistakeTraining(deck, results, rng(19)).every(task => task.key?.id === key.id && !deck.some(original => original.notes.join() === task.notes.join())));
    }
  }
});

test("each atonal interval covers all twelve lower pitch classes before reshuffling", () => {
  for (const seed of [0, 1, 23, 415, 900]) {
    const draw = createAtonalIntervalTranspositions(rng(seed));
    const random = rng(seed + 1);
    const bySize: number[][] = Array.from({ length: 17 }, () => []);
    for (let round = 0; round < 36; round++) {
      const deck = makeEarTraining({ subject: "intervals", level: "hard", context: "free" }, random, draw);
      assert.equal(deck.length, 17);
      assert.equal(deck.filter(task => task.notes[0] > task.notes[1]).length, 8);
      assert.equal(deck.filter(task => task.notes[0] < task.notes[1]).length, 8);
      for (const task of deck) {
        assert.equal(task.kind, "interval");
        if (task.kind !== "interval") assert.fail("Expected interval");
        assert.equal(Math.abs(task.notes[0] - task.notes[1]), task.interval);
        assert.equal(task.key, null);
        const lower = Math.min(...task.notes);
        assert.ok(lower >= 54 && lower <= 65);
        assert.ok(Math.max(...task.notes) <= 81);
        assert.deepEqual(exerciseAudio(task).map(group => group.notes[0]), task.notes);
        bySize[task.interval].push(mod(lower));
      }
    }
    for (const sequence of bySize) {
      assert.equal(sequence.length, 36);
      for (let start = 0; start < sequence.length; start += 12) {
        assert.deepEqual(sequence.slice(start, start + 12).toSorted((a,b) => a-b), [0,1,2,3,4,5,6,7,8,9,10,11]);
        if (start > 0) assert.notEqual(sequence[start-1], sequence[start]);
      }
    }
  }
});

test("tonal rounds, chord rounds and mistake review do not consume the atonal draw across mixed levels", () => {
  const draw = createAtonalIntervalTranspositions(rng(19));
  const baseline = createAtonalIntervalTranspositions(rng(19));
  const blocked = () => assert.fail("Atonal transposition deck consumed out of scope");
  const random = rng(20);
  makeEarTraining({ subject: "intervals", context: "tonal", level: "hard" }, random, blocked);
  makeEarTraining({ subject: "chords", context: "free", level: "expert" }, random, blocked);
  for (const level of ["easy", "medium", "hard"] as const) {
    const tasks = makeEarTraining({ subject: "intervals", context: "free", level }, random, draw);
    assert.deepEqual(tasks.map(task => Math.min(...task.notes)), tasks.map(task => {
      if (task.kind !== "interval") assert.fail("Expected interval");
      return baseline(task.interval);
    }));
    const first = tasks[0];
    const expected = exerciseAnswer(first);
    const result = finishRound(answerRound(freshRound, expected, "unrecognized"), expected)!;
    const review = makeMistakeTraining(tasks, [result], rng(31));
    assert.equal(review.length, 1);
    assert.ok(!tasks.some(task => task.notes.join() === review[0].notes.join()));
  }
});

test("tonal lower transpositions exhaust the independently computed legal classes for every written key and size", () => {
  for (const seed of [0, 1, 21, 879]) {
    const draw = createTonalIntervalTranspositions(rng(seed));
    for (const key of tonalKeyPool()) {
      const relative = key.mode === "minor" ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
      for (let size = 0 as import("../lib/ear-training").Interval; size <= 16; size++) {
        const legal = relative.filter(low => relative.includes(mod(low + size)));
        if (!legal.length) {
          assert.equal(draw(key, size, false), undefined);
          continue;
        }
        let previous: number | undefined;
        for (let cycle = 0; cycle < 3; cycle++) {
          const observed: number[] = [];
          for (let n = 0; n < legal.length; n++) {
            const descending = (n + cycle) % 2 === 0;
            const pair = draw(key, size, descending)!;
            assert.equal(pair[1] - pair[0], size === 0 ? 0 : descending ? -size : size);
            assert.ok(pair.every(note => note >= 46 && note <= 86));
            assert.ok(pair.every(note => relative.includes(mod(note-key.tonic))));
            const lower = mod(Math.min(...pair) - key.tonic);
            if (n === 0 && cycle > 0 && legal.length > 1) assert.notEqual(lower, previous);
            previous = lower;
            observed.push(lower);
          }
          assert.deepEqual(observed.toSorted((a,b) => a-b), legal);
        }
      }
    }
  }
});

test("enharmonic written keys have separate decks; chord, atonal and review audio do not consume them", () => {
  const keys = tonalKeyPool();
  const sharp = keys.find(key => key.id === "major:F#")!;
  const flat = keys.find(key => key.id === "major:Gb")!;
  const constant = () => .5;
  const draw = createTonalIntervalTranspositions(constant);
  const blocked = () => assert.fail("Tonal transposition deck consumed out of scope");
  const notTonal = createAtonalIntervalTranspositions(constant);
  for (const settings of [
    { subject: "intervals", level: "hard", context: "free" },
    { subject: "chords", level: "expert", context: "free" },
    { subject: "chords", level: "expert", context: "tonal" },
  ] as const) makeEarTraining(settings, constant, notTonal, blocked);
  const low = (notes: readonly number[]) => mod(Math.min(...notes));
  assert.equal(low(draw(sharp, 0, false)!), low(draw(flat, 0, false)!));
  assert.equal(low(draw(sharp, 0, true)!), low(draw(flat, 0, true)!));
  const round = (key: typeof sharp) => makeEarTraining({
    subject: "intervals", level: "hard", context: "tonal",
    tonal: { max: 7, sign: "both", mode: "major", keyId: key.id },
  }, constant, undefined, draw);
  for (const key of [sharp, flat]) {
    const tasks = round(key);
    assert.ok(tasks.every(task => task.key?.id === key.id));
    assert.equal(tasks.length, 17);
    assert.equal(tasks.filter(task => task.notes[0] > task.notes[1]).length, 8);
    assert.equal(tasks.filter(task => task.notes[0] < task.notes[1]).length, 8);
    assert.ok(tasks.every(task => exerciseDegrees(task).every(step => step >= 1 && step <= 7)));
    const first = tasks[0];
    const expected = exerciseAnswer(first);
    const result = finishRound(answerRound(freshRound, expected, "unrecognized"), expected)!;
    const [review] = makeMistakeTraining(tasks, [result], constant);
    assert.ok(review && review.key?.id === key.id && !tasks.some(task => task.notes.join() === review.notes.join()));
  }
});

test("each of twelve atonal qualities covers every root class; repeated Easy/Hard appearances draw separately", () => {
  for (const seed of [0, 1, 21, 879]) {
    const draw = createChordRootTranspositions(rng(seed));
    const random = rng(seed + 1);
    const byQuality = new Map<string, number[]>();
    for (let i=0;i<36;i++) {
      const tasks=makeEarTraining({ subject:"chords",level:"expert",context:"free" },random,undefined,undefined,draw);
      assert.equal(tasks.length,12);
      for(const task of tasks) {
        if(task.kind!=="chord") assert.fail("Expected chord");
        assert.equal(task.inversion,0);
        assert.equal(task.notes[0],task.root);
        const roots=byQuality.get(task.chord)??[];
        roots.push(mod(task.root));
        byQuality.set(task.chord,roots);
      }
    }
    assert.equal(byQuality.size,12);
    for(const sequence of byQuality.values()) {
      assert.equal(sequence.length,36);
      for(let start=0;start<36;start+=12) {
        assert.deepEqual(sequence.slice(start,start+12).toSorted((a,b)=>a-b),[0,1,2,3,4,5,6,7,8,9,10,11]);
        if(start>0) assert.notEqual(sequence[start-1],sequence[start]);
      }
    }
    for(const level of ["easy","hard"] as const) {
      const tasks=makeEarTraining({subject:"chords",level,context:"free"},random,undefined,undefined,draw);
      for(const quality of new Set(tasks.map(exerciseAnswer))) {
        const two=tasks.filter(task=>task.kind==="chord"&&task.chord===quality);
        assert.equal(two.length,2);
        assert.ok(two[0].kind==="chord"&&two[1].kind==="chord");
        assert.notEqual(mod(two[0].root),mod(two[1].root));
      }
    }
  }
});

test("tonal chord cycles exhaust only the eligible diatonic roots in all thirty written keys", () => {
  for(const seed of [1,45,893]) {
    const draw=createChordRootTranspositions(rng(seed));
    for(const key of tonalKeyPool()) {
      const scale=key.mode==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
      for(const [quality,voicing] of Object.entries(chordVoicings) as [keyof typeof chordVoicings,readonly number[]][]) {
        const eligible=scale.filter(root=>voicing.every(step=>scale.includes(mod(root+step))));
        if(!eligible.length) {
          assert.equal(draw(quality,key),undefined);
          continue;
        }
        let last:number|undefined;
        for(let cycle=0;cycle<3;cycle++) {
          const seen=eligible.map((_,index)=>{
            const root=mod(draw(quality,key)!-key.tonic);
            if(index===0&&cycle>0&&eligible.length>1) assert.notEqual(root,last);
            last=root;
            return root;
          });
          assert.deepEqual(seen.toSorted((a,b)=>a-b),eligible);
        }
      }
      const tonal={keyId:key.id,max:7,sign:"both",mode:key.mode} as const;
      const tasks=makeEarTraining({subject:"chords",context:"tonal",level:"hard",tonal},rng(seed),undefined,undefined,draw);
      for(const task of tasks) {
        if(task.kind!=="chord") assert.fail("Expected chord");
        assert.equal(task.key?.id,key.id);
        assert.ok(task.notes.every(note=>scale.includes(mod(note-key.tonic))));
        assert.deepEqual(task.notes,chordNotes(task.root,task.chord,task.inversion));
        assert.deepEqual(exerciseDegrees(task),[scale.indexOf(mod(task.root-key.tonic))+1]);
        if(task.inversion>0) assert.notEqual(mod(task.notes[0]),mod(task.root));
      }
    }
  }
});

test("written-key chord decks are isolated from atonal decks, intervals, demos and review", () => {
  const pools=tonalKeyPool(), sharp=pools.find(key=>key.id==="major:F#")!, flat=pools.find(key=>key.id==="major:Gb")!;
  const draw=createChordRootTranspositions(()=>.5), control=createChordRootTranspositions(()=>.5);
  const blocked=()=>assert.fail("Chord transposition deck consumed on interval");
  for(const context of ["free","tonal"] as const) {
    makeEarTraining({subject:"intervals",context,level:"hard"},rng(81),undefined,undefined,blocked);
  }
  for(const key of [sharp,null,flat,sharp,flat,null]) {
    assert.equal(draw("major",key),control("major",key));
    const settings={subject:"chords",context:key?"tonal":"free",level:"expert"} as const;
    earDemo(settings);
    const tasks=makeEarTraining(settings,rng(21));
    const correct=exerciseAnswer(tasks[0]);
    assert.ok(makeMistakeTraining(tasks,[finishRound(answerRound(freshRound,correct,"unrecognized"),correct)!],rng(14)).length);
  }
  assert.equal(draw("major",sharp),control("major",sharp));
});
