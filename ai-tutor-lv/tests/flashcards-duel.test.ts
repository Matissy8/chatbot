import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { additionalFlashcards } from "../lib/flashcard-expansion";
import { flashcards } from "../lib/music-learning-data";
import {
  createMusicDuelRound,
  MUSIC_DUEL_CATEGORIES,
  MUSIC_DUEL_PAIR_COUNTS,
  MUSIC_DUEL_TERMS,
} from "../lib/music-terms-duel";

function uniqueStrings(values: readonly string[], label: string) {
  const cleaned = values.map((value) => value.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase());
  assert.ok(cleaned.every(Boolean), `Missing ${label}`);
  const duplicates = cleaned.filter((value, index) => cleaned.indexOf(value) !== index);
  assert.deepEqual(duplicates, [], `Duplicate ${label}`);
}

function seedRandom(initial: number) {
  let seed = initial;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

test("flashcards have stable unique ids, distinct prompts and original worked examples", () => {
  assert.equal(flashcards[0].id, "allegro");
  assert.ok(flashcards.some((card) => card.id === "a-cappella"));
  assert.ok(additionalFlashcards.length >= 90);
  uniqueStrings(flashcards.map(({ id }) => id), "flashcard IDs");
  uniqueStrings(flashcards.map(({ term }) => term), "flashcard terms");
  for (const card of additionalFlashcards) {
    assert.match(card.id, /^[a-z0-9-]+$/u);
    assert.ok(card.category && card.definition.length >= 12 && card.example.trim().length >= 5, card.id);
  }
  assert.match(additionalFlashcards.find((card) => card.id === "interval-diminished-fourth")!.definition, /pm4/u);
  assert.match(additionalFlashcards.find((card) => card.id === "chord-g7-third-inversion")!.definition, /D2.*G7\/F/u);
});

test("both flashcard SQL entry points authorize exactly the catalog ids", () => {
  const catalogIds = flashcards.map((entry) => entry.id).sort();
  for (const file of ["schema_learning_features.sql", "schema_update_pins_cards.sql"]) {
    const sql = readFileSync(new URL(`../supabase/${file}`, import.meta.url), "utf8");
    const allowed = sql.match(/p_card_id not in \(([\s\S]*?)\) then raise exception 'unknown flashcard'/u)?.[1];
    assert.ok(allowed, file);
    const sqlIds = [...allowed.matchAll(/'([^']+)'/gu)].map((match) => match[1]).sort();
    assert.deepEqual(sqlIds, catalogIds, file);
  }
});

test("all duel prompts and matches are present and individually distinguishable in all three languages", () => {
  uniqueStrings(MUSIC_DUEL_TERMS.map((item) => item.id), "duel IDs");
  assert.ok(MUSIC_DUEL_TERMS.length >= 100);
  for (const language of ["lv", "en", "ru"] as const) {
    uniqueStrings(MUSIC_DUEL_TERMS.map((item) => item.prompts?.[language] ?? item.italian), `${language} duel prompts`);
    uniqueStrings(MUSIC_DUEL_TERMS.map((item) => item.translations[language]), `${language} duel matches`);
  }
  const intervals = MUSIC_DUEL_TERMS.filter((item) => item.category === "Intervāli");
  assert.equal(intervals.length, 13);
  for (const [index, item] of intervals.entries()) assert.equal(Number.parseInt(item.translations.lv, 10), index);
  assert.match(MUSIC_DUEL_TERMS.find((item) => item.id === "dt-06")!.translations.lv, /konteksta/u);
});

test("every duel topic supports 3, 5 and 7 full unambiguous pairs with independent order and minimal repeat", () => {
  for (const topic of ["Visi", ...MUSIC_DUEL_CATEGORIES] as const) {
    const count = MUSIC_DUEL_TERMS.filter((item) => topic === "Visi" || item.category === topic).length;
    assert.ok(count >= 7, topic);
    for (const size of MUSIC_DUEL_PAIR_COUNTS) {
      for (let seed = 0; seed < 10; seed += 1) {
        const rand = seedRandom(seed);
        const first = createMusicDuelRound(topic, size, [], rand);
        const firstIds = first.left.map((item) => item.id);
        const firstRight = first.right.map((item) => item.id);
        assert.equal(first.left.length, size, topic);
        assert.equal(new Set(firstIds).size, size, topic);
        assert.deepEqual([...firstIds].sort(), [...firstRight].sort(), topic);
        assert.notDeepEqual(firstIds, firstRight, topic);
        assert.ok(first.left.every((item) => topic === "Visi" || item.category === topic));
        const second = createMusicDuelRound(topic, size, firstIds, rand);
        assert.equal(new Set(second.left.map((item) => item.id)).size, size);
        assert.equal(second.left.filter((item) => firstIds.includes(item.id)).length, Math.max(2 * size - count, 0), topic);
      }
    }
  }
});
