import { test } from "node:test";
import assert from "node:assert/strict";
import { flashcards } from "../lib/flashcards-catalog";
import { flashcardChapters, chapterForCategory } from "../lib/flashcard-chapters";
import { glossaryEntries, normalizeMusicSearch, searchMusicCards } from "../lib/flashcard-glossary";

test("pm4 keeps its correct headword and exercise links under old notation and accentless input", () => {
  for (const query of ["pm4", "PM 4", "sm4", "pamazinata kvarta", "pamazinātā kvarta"]) {
    const { terms, cards } = searchMusicCards(query);
    assert.equal(terms[0].entry.term, "Pamazināta kvarta", query);
    assert.equal(terms[0].entry.abbreviation, "pm4", query);
    assert.match(terms[0].entry.definition, /četrus pustoņus/u);
    assert.equal(terms[0].entry.example, "do–fa♭");
    assert.ok(cards.some((card) => card.id === "interval-diminished-fourth"), query);
  }
  assert.equal(searchMusicCards("pl4").terms[0].entry.term, "Palielināta kvarta");
  assert.equal(searchMusicCards("pm5").terms[0].entry.term, "Pamazināta kvinta");
});

test("global search covers every chapter; results use original IDs and rank headwords first", () => {
  const cases = [
    ["diezs", "Diēzs", "notation"], ["Sinkope", "Sinkope", "rhythm"],
    ["TRITONS", "Tritons", "intervals"], ["harmoniskais minors", "Harmoniskais minors", "scales"],
    ["D65", "Dominantes kvintsekstakords", "harmony"], ["rit.", "Ritardando", "performance"],
    ["rondo", "Rondo forma", "form"], ["tuba", "Tuba", "instruments"],
  ] as const;
  const ids = new Set(flashcards.map((card) => card.id));
  assert.equal(ids.size, 1000);
  for (const [q, name, chapter] of cases) {
    const { terms, cards } = searchMusicCards(q);
    assert.equal(terms[0].entry.term, name);
    assert.equal(terms[0].entry.chapter, chapter);
    assert.ok(cards.some((card) => chapterForCategory(card.category) === chapter), q);
    assert.ok(cards.every((card) => ids.has(card.id)));
    assert.equal(new Set(cards.map(({ id }) => id)).size, cards.length);
  }
  assert.equal(new Set(glossaryEntries.map((entry) => entry.id)).size, glossaryEntries.length);
  assert.deepEqual(new Set(glossaryEntries.map((entry) => entry.chapter)), new Set(flashcardChapters.map((chapter) => chapter.id)));
});

test("search handles punctuation, unknown words, and short music markings", () => {
  assert.equal(normalizeMusicSearch("  H♭ — C♯ / Nošu  "), "hb c# / nosu");
  for (const query of ["", "  ", "!!!", "zzzinavtada"]) assert.deepEqual(searchMusicCards(query), { terms: [], cards: [] });
  assert.equal(searchMusicCards("p").terms[0].entry.term, "Piano");
  assert.equal(searchMusicCards("ff").terms[0].entry.term, "Fortissimo");
  assert.equal(searchMusicCards("pamazinata kvart").terms[0].entry.term, "Pamazināta kvarta");
});
