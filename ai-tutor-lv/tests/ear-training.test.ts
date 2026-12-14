import assert from "node:assert/strict";
import test from "node:test";
import {
  answerRound, choicesByLevel, compareIntervals, createTraining, finishRound,
  freshRound, intervals, midiToFrequency, retryRound, scoreTraining,
} from "../lib/ear-training";
import { translate } from "../lib/i18n";

const randomFor = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

test("easy remains eight ascending exercises with two of each existing answer", () => {
  const deck = createTraining(randomFor(100), "easy");
  assert.equal(deck.length, 8);
  for (const interval of choicesByLevel.easy) {
    assert.equal(deck.filter((q) => q.interval === interval).length, 2);
  }
  deck.forEach(({ notes: [start, end], interval }) => assert.equal(end - start, interval));
});

test("hard decks use every option in both directions without immediate repeats", () => {
  for (const random of [() => 0, () => .9999, ...Array.from({ length: 100 }, (_, seed) => randomFor(seed + 1))]) {
    const deck = createTraining(random, "hard");
    assert.equal(deck.length, 14);
    for (const interval of choicesByLevel.hard) {
      assert.deepEqual(deck.filter((q) => q.interval === interval).map(({ notes: [start, end] }) => end - start).sort((a, b) => a - b), [-interval, interval]);
    }
    for (const [i, q] of deck.entries()) {
      assert.notEqual(deck[i - 1]?.interval, q.interval);
      assert.ok(q.notes.every(note => note >= 55 && note <= 78));
    }
  }
});

test("a descending retry plays both choices descending and retains first attempt in score", () => {
  const exercise = { notes: [72, 66] as const, interval: 6 as const };
  assert.deepEqual(compareIntervals(exercise, 7), [[72, 65], [72, 66]]);
  assert.deepEqual(compareIntervals({ notes: [60, 68], interval: 8 }, 9), [[60, 69], [60, 68]]);
  const wrong = answerRound(freshRound, 6, 7);
  const result = finishRound(answerRound(retryRound(wrong), 6, 6), 6);
  assert.deepEqual(result, { firstSelected: 7, expected: 6, corrected: true });
  assert.deepEqual(scoreTraining([result!]), { firstCorrect: 0, firstIncorrect: 1, corrected: 1 });
});

test("new answers are translated and honor both tuning settings", () => {
  for (const lang of ["en", "ru"] as const) {
    choicesByLevel.hard.forEach((value) => assert.notEqual(translate(lang, intervals[value]), intervals[value]));
  }
  assert.equal(midiToFrequency(69, 440), 440);
  assert.equal(midiToFrequency(69, 442), 442);
});
