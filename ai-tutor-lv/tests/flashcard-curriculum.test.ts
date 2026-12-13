import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { flashcards, hasFlashcard, reviewRpcForFlashcard } from "../lib/flashcards-catalog";
import { cardsInChapter, chapterForCategory, flashcardChapters } from "../lib/flashcard-chapters";
import { originalFlashcards } from "../lib/music-learning-data";
import { additionalFlashcards } from "../lib/flashcard-expansion";
import { curriculumFlashcards } from "../lib/flashcard-curriculum";

test("exactly 1,000 useful unique cards, with all original progress IDs preserved", () => {
  assert.equal(flashcards.length, 1000);
  assert.equal(curriculumFlashcards.length, 816);
  assert.equal(new Set(flashcards.map((card) => card.id)).size, flashcards.length);
  const prompts = new Set<string>();
  for (const card of flashcards) {
    assert.match(card.id, /^[a-z0-9][a-z0-9-]{0,80}$/);
    assert.ok(card.term.trim() && card.definition.trim(), card.id);
    assert.ok(hasFlashcard(card.id), card.id);
    const prompt = card.term.trim().toLocaleLowerCase("lv").replace(/\s+/gu, " ");
    assert.ok(!prompts.has(prompt), "Duplicate prompt: " + card.term);
    prompts.add(prompt);
  }
  for (const card of [...originalFlashcards, ...additionalFlashcards]) {
    assert.ok(hasFlashcard(card.id), "Missing legacy id " + card.id);
  }
});

test("eight non-empty chapters form an exact partition and all category filters are valid", () => {
  assert.equal(flashcardChapters.length, 8);
  assert.equal(new Set(flashcardChapters.flatMap((c) => [...c.categories])).size,
    flashcardChapters.reduce((sum,c) => sum + c.categories.length, 0));
  const members = flashcardChapters.flatMap(({ id }) => {
    const cards = cardsInChapter(id);
    assert.ok(cards.length >= 30, id);
    assert.ok(cards.every((card) => chapterForCategory(card.category) === id));
    return cards.map((card) => card.id);
  });
  assert.equal(members.length, flashcards.length);
  assert.equal(new Set(members).size, flashcards.length);
});

test("only additional catalog IDs use the additive review RPC, and SQL matches it exactly", () => {
  const sql = readFileSync(new URL("../supabase/schema_flashcard_curriculum.sql", import.meta.url), "utf8");
  const block = sql.match(/p_card_id not in \(([\s\S]*?)\n  \)/)?.[1];
  assert.ok(block);
  const installed = [...block.matchAll(/'([a-z0-9-]+)'/g)].map((hit) => hit[1]);
  const additional = [...additionalFlashcards, ...curriculumFlashcards].map((card) => card.id);
  assert.deepEqual(installed, additional);
  for (const { id } of originalFlashcards) assert.equal(reviewRpcForFlashcard(id), "record_flashcard_review");
  for (const id of additional) assert.equal(reviewRpcForFlashcard(id), "record_curriculum_flashcard_review");
  assert.equal(reviewRpcForFlashcard("curr-made-up-id"), null);
});

test("selected spelling, clef, harmony and rhythm answers match known examples", () => {
  const byId = new Map(flashcards.map((card) => [card.id, card]));
  const cases: ReadonlyArray<readonly [string, RegExp, RegExp?]> = [
    ["curr-interval-c-pm4", /pamazināta kvarta \(pm4\)/, /C–Fes/],
    ["curr-interval-f-pl4", /palielināta kvarta \(pl4\)/, /F–H/],
    ["curr-interval-h-pm5", /pamazināta kvinta \(pm5\)/, /H–F/],
    ["curr-build-chord-c-maj7", /^C–E–G–H\./],
    ["curr-build-chord-h-dim7", /^H–D–F–As\./],
    ["curr-major-fs-signature", /Fis, Cis, Gis, Dis, Ais, Eis/],
    ["curr-minor-a-harmonic", /^A–H–C–D–E–F–Gis–A\./],
    ["curr-staff-treble-2", /pirmās oktāvas sol \(G4\)/],
    ["curr-staff-bass-6", /mazās oktāvas fa \(F3\)/],
    ["curr-timing-120-3", /1,5 s/],
  ];
  for (const [id, answer, prompt] of cases) {
    const card = byId.get(id);
    assert.ok(card, id);
    assert.match(card.definition, answer, id);
    if (prompt) assert.match(card.term, prompt, id);
  }
});
