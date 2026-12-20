import assert from "node:assert/strict";
import test from "node:test";
import {
  answerRound, choicesByLevel, compareIntervals, createTraining, finishRound,
  freshRound, intervals, midiToFrequency, retryRound, scoreTraining,
} from "../lib/ear-training";
import { translate } from "../lib/i18n";
import { parseIntervalAnswer } from "../lib/ear-training-answers";

const randomFor = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
};

test("easy covers eight ascending/unison choice sizes from prīma through kvinta", () => {
  const deck = createTraining(randomFor(100), "easy");
  assert.equal(deck.length, 8);
  for (const interval of choicesByLevel.easy) {
    assert.equal(deck.filter((q) => q.interval === interval).length, 1);
  }
  deck.forEach(({ notes: [start, end], interval }) => assert.equal(end - start, interval));
});

test("hard spans prīma through decīma once, and balances both directions", () => {
  const unisonStarts = new Set<number>();
  const tenthDirections = new Set<number>();
  for (const random of [() => 0, () => .9999, ...Array.from({ length: 100 }, (_, seed) => randomFor(seed + 1))]) {
    const deck = createTraining(random, "hard");
    assert.equal(deck.length, 17);
    assert.deepEqual(deck.map(q => q.interval).sort((a, b) => a - b), Array.from({ length: 17 }, (_, n) => n));
    let up = 0;
    let down = 0;
    for (const { interval, notes: [first, second] } of deck) {
      assert.equal(Math.abs(first - second), interval);
      assert.ok(first >= 54 && second >= 54 && first <= 78 && second <= 78);
      if (first < second) up++;
      if (first > second) down++;
      if (interval === 0) unisonStarts.add(first);
      if (interval === 16) tenthDirections.add(Math.sign(second - first));
    }
    assert.equal(up, 8);
    assert.equal(down, 8);
  }
  assert.ok(unisonStarts.size > 5);
  assert.deepEqual(tenthDirections, new Set([-1, 1]));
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

test("unison comparisons do not collapse other answers to the same pitch", () => {
  assert.deepEqual(compareIntervals({ notes: [62, 62], interval: 0 }, 16), [[62, 78], [62, 62]]);
  assert.deepEqual(compareIntervals({ notes: [77, 61], interval: 16 }, 0), [[77, 77], [77, 61]]);
  const attempt = answerRound(freshRound, 16, 0);
  assert.equal(attempt.firstSelected, 0);
  assert.deepEqual(finishRound(attempt, 16), {firstSelected: 0, expected: 16, corrected: false});
});

test("new answers are translated and honor both tuning settings", () => {
  for (const lang of ["en", "ru"] as const) {
    choicesByLevel.hard.forEach((value) => assert.notEqual(translate(lang, intervals[value]), intervals[value]));
  }
  assert.equal(midiToFrequency(69, 440), 440);
  assert.equal(midiToFrequency(69, 442), 442);
});

test("medium has 13 sizes through the octave, including six upward and six downward prompts", () => {
  for (const seed of [1, 100, 991]) {
    const deck = createTraining(randomFor(seed), "medium");
    assert.deepEqual(deck.map(q => q.interval).sort((a, b) => a - b), Array.from({ length: 13 }, (_, n) => n));
    assert.equal(deck.filter(q => q.notes[0] < q.notes[1]).length, 6);
    assert.equal(deck.filter(q => q.notes[0] > q.notes[1]).length, 6);
  }
});

test("typed answers recognize LV/EN/RU names and case-sensitive shortcuts without guessing", () => {
  for (const size of choicesByLevel.hard) {
    for (const language of ["lv", "en", "ru"] as const) {
      assert.equal(parseIntervalAnswer("  " + translate(language, intervals[size]).toUpperCase().replace(/ /g, "   ") + " "), size);
    }
  }
  for (const [name, size] of [
    ["tira prima", 0], ["MAZA   Terca", 3], ["t1", 0], ["P1", 0],
    ["m3", 3], ["M3", 4], ["l3", 4], ["m 10", 15], ["M10", 16], ["L10", 16],
    ["pl4", 6], ["Pm5", 6], ["augmented fourth", 6], ["diminished fifth", 6],
    ["palielinātā kvarta", 6], ["pamazināta kvinta", 6],
    ["pm4", null], ["sm4", null], ["pamazināta kvarta", null], ["", null],
    ["  ", null], ["3", null], ["kaut kas", null],
  ] as const) assert.equal(parseIntervalAnswer(name), size, name);
});

test("raw initial typed mistakes persist across a correct retry, even for zero", () => {
  const unknown = answerRound(freshRound, 0, "unrecognized", "  qqq ");
  const corrected = answerRound(retryRound(unknown), 0, 0, "Tīra prīma");
  const result = finishRound(corrected, 0);
  assert.deepEqual(result, { firstSelected: "unrecognized", firstInput: "  qqq ", expected: 0, corrected: true });
  assert.deepEqual(scoreTraining([result!]), { firstCorrect: 0, firstIncorrect: 1, corrected: 1 });
  assert.deepEqual(finishRound(answerRound(freshRound, 0, 0, " P1 "), 0),
    { firstSelected: 0, firstInput: " P1 ", expected: 0, corrected: false });
});
