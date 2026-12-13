import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MUSIC_DUEL_TERMS, MUSIC_DUEL_CATEGORIES, MUSIC_DUEL_PAIR_COUNTS, DUEL_SIMILAR_FAMILIES, DUEL_EXCLUSION_GROUPS,
  canPairInSameDuel, createMusicDuelRound, musicDuelPool, type MusicDuelTopic,
} from "../lib/music-terms-duel";

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

test("all 100 labels are Italian study markings with complete meanings in three languages", () => {
  assert.equal(MUSIC_DUEL_TERMS.length, 100);
  assert.equal(new Set(MUSIC_DUEL_TERMS.map((item) => item.id)).size, 100);
  assert.equal(new Set(MUSIC_DUEL_TERMS.map((item) => item.italian.toLowerCase())).size, 100);
  for (const pair of MUSIC_DUEL_TERMS) {
    for (const lang of ["lv", "en", "ru"] as const) assert.ok(pair.translations[lang]);
  }
  assert.deepEqual(MUSIC_DUEL_CATEGORIES.map((topic) => musicDuelPool(topic).length), [32, 26, 31, 11]);
  assert.equal(MUSIC_DUEL_TERMS.find(({ id }) => id === "dt-17")?.translations.lv, "Klusi");
  assert.equal(MUSIC_DUEL_TERMS.find(({ id }) => id === "dt-16")?.translations.lv, "Ļoti klusi");
  assert.ok(MUSIC_DUEL_TERMS.find(({ id }) => id === "dt-95")?.translations.lv.includes("segno"));
});

test("in every category and size, each round has unique answers and different column orders", () => {
  const topics: MusicDuelTopic[] = ["Visi", "Līdzīgi", ...MUSIC_DUEL_CATEGORIES];
  for (let seed = 0; seed < 100; seed++) {
    for (const topic of topics) for (const size of MUSIC_DUEL_PAIR_COUNTS) {
      const { left, right } = createMusicDuelRound(topic, size, new Set(), new Set(), seeded(seed));
      assert.equal(left.length, size);
      const ids = left.map(({ id }) => id);
      assert.notDeepEqual(right.map(({ id }) => id), ids);
      assert.deepEqual(right.map(({ id }) => id).sort(), [...ids].sort());
      assert.equal(new Set(ids).size, size);
      assert.ok(left.every((item, i) => left.slice(i + 1).every((other) => canPairInSameDuel(item, other))));
      for (const group of DUEL_EXCLUSION_GROUPS) {
        const protectedPairs = new Set<string>(group);
        assert.ok(ids.filter((id) => protectedPairs.has(id)).length < 2);
      }
    }
  }
});

test("similar-term rounds foreground related words without forcing equivalent matches", () => {
  for (let seed = 0; seed < 100; seed++) {
    const { left } = createMusicDuelRound("Līdzīgi", 5, new Set(), new Set(), seeded(seed));
    assert.ok(DUEL_SIMILAR_FAMILIES.some((family) => {
      const names = new Set<string>(family);
      return left.filter(({ id }) => names.has(id)).length >= 2;
    }));
  }
});

test("normal play selects unseen terms before repeats and avoids the preceding round where possible", () => {
  const have = new Set<string>();
  let last = new Set<string>();
  const rand = seeded(86);
  for (let i = 0; i < 7; i++) {
    const { left } = createMusicDuelRound("Visi", 7, have, last, rand);
    for (const { id } of left) assert.equal(have.has(id), false);
    last = new Set(left.map(({ id }) => id));
    for (const id of last) have.add(id);
  }
  assert.equal(have.size, 49);
});
