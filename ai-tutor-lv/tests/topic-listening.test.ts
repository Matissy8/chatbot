import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOPIC_PIECES, clipPath, createPieceRound, type ListeningMode } from "../lib/topic-listening";

test("four different works, composers, audible features and locally encoded clips", () => {
  for (const kind of ["work", "composer", "feature"] as const) {
    for (const language of ["lv", "en", "ru"] as const) {
      assert.equal(new Set(TOPIC_PIECES.map((piece) => piece[kind][language])).size, 4);
    }
  }
  for (const piece of TOPIC_PIECES) {
    const path = clipPath(piece);
    assert.match(path, /^\/maestro-listening\/clip-0[1-4]\.mp3$/);
    const bytes = readFileSync(new URL("../public" + path, import.meta.url));
    assert.ok(bytes.length > 40_000 && bytes.length < 150_000);
    assert.equal(bytes.toString("ascii", 0, 3), "ID3");
    assert.ok(piece.source.startsWith("https://www.mutopiaproject.org/"));
  }
  assert.match(TOPIC_PIECES[0].work.lv, /Clair de lune/);
  assert.equal(TOPIC_PIECES[0].composer.lv, "Klods Debisī");
});

test("each round has every piece once, four unique alternatives and matching question types", () => {
  for (let seed = 0; seed < 100; seed++) {
    for (const mode of ["mixed", "work", "composer", "feature"] as ListeningMode[]) {
      let state = seed;
      const round = createPieceRound(mode, () => ((state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0) / 2 ** 32));
      assert.equal(round.length, 4);
      assert.equal(new Set(round.map(({ piece }) => piece.id)).size, 4);
      for (const { piece, kind, choices } of round) {
        assert.equal(new Set(choices.map((item) => item.id)).size, 4);
        assert.equal(choices.filter((item) => item.id === piece.id).length, 1);
        assert.equal(mode === "mixed" || kind === mode, true);
      }
      if (mode === "mixed") assert.deepEqual(round.map(({ kind }) => kind).sort(), ["composer", "feature", "work", "work"]);
    }
  }
});
