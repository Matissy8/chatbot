import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  answerRound, compareIntervals, createTraining, freshRound, midiToFrequency, retryRound,
} from "../lib/ear-training";

for (const tuning of [440, 442] as const) {
  assert.equal(midiToFrequency(57, tuning), tuning / 2);
  assert.equal(midiToFrequency(69, tuning), tuning);
  assert.equal(midiToFrequency(81, tuning), tuning * 2);
  for (let midi = 48; midi < 84; midi++) {
    assert.ok(Math.abs(midiToFrequency(midi + 1, tuning) / midiToFrequency(midi, tuning) - 2 ** (1 / 12)) < 1e-12);
  }
}

for (let seed = 0; seed < 100; seed++) {
  let state = seed;
  const exercises = createTraining(() => ((state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0) / 2 ** 32));
  assert.equal(exercises.length, 8);
  assert.deepEqual(exercises.map(({ interval }) => interval).sort((a, b) => a - b), [3, 3, 4, 4, 5, 5, 7, 7]);
  for (const [index, exercise] of exercises.entries()) {
    assert.notEqual(exercise.interval, exercises[index - 1]?.interval);
    assert.equal(exercise.notes[1] - exercise.notes[0], exercise.interval);
    const incorrect = exercise.interval === 3 ? 4 : 3;
    const [played, actual] = compareIntervals(exercise, incorrect);
    assert.deepEqual(played, [actual[0], actual[0] + incorrect]);
    assert.deepEqual(actual, exercise.notes);
    const first = answerRound(freshRound, exercise.interval, incorrect);
    assert.equal(first.firstCorrect, false);
    assert.equal(answerRound(first, exercise.interval, exercise.interval), first);
    assert.deepEqual(answerRound(retryRound(first), exercise.interval, exercise.interval), {
      firstCorrect: false, outcome: { correct: true },
    });
  }
}

const sample = readFileSync(new URL("../public/maestro-audio/beethoven5-opening.mp3", import.meta.url));
assert.ok(sample.length > 10_000 && sample.length < 50_000, "The short, local audio sample is present");
assert.equal(sample.toString("ascii", 0, 3), "ID3");

console.log("Listening practice: both tunings, 100 quiz sequences and retries, local MP3 passed.");
