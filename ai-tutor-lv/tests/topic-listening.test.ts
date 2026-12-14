import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLASSIC_TARGETS, TOPIC_PIECES, clipPath } from "../lib/topic-listening";
import { IMPRESSIONISM_TARGETS, RAVEL } from "../lib/impressionism-listening";
import { availableQuizModes, createListeningRound, formatListeningPoints, gradeListeningAnswer, writtenFields, type ListeningTarget } from "../lib/topic-listening-engine";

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

const rng = (seed: number) => () => ((seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0) / 2 ** 32);
const mockExpanded: readonly ListeningTarget[] = IMPRESSIONISM_TARGETS.map((target) => ({
  ...target,
  clips: [{ id: target.id, path: `/mock/${target.id}.mp3`, credit: "mock", url: "https://example.com" }],
}));
const find = (id: string) => mockExpanded.find((x) => x.id === id)!;

test("the classic four still form a complete mixed round", () => {
  const round = createListeningRound(CLASSIC_TARGETS, { difficulty: "medium", count: 10, mode: "mixed", language: "lv" }, rng(11));
  assert.equal(round.length, 4);
  assert.deepEqual(new Set(round.map(({ target }) => target.id)), new Set(["01", "02", "03", "04"]));
  assert.ok(round.every((q) => q.kind !== "written" && q.options.length === 4));
});

test("5, 10 and all 28 questions continue safely with repeated composers and works", () => {
  for (const language of ["lv", "en", "ru"] as const) {
    for (let seed = 0; seed < 30; seed++) {
      for (const count of [5, 10, 28]) {
        const round = createListeningRound(mockExpanded, { difficulty: "medium", count, mode: "mixed", language }, rng(seed));
        assert.equal(round.length, count);
        assert.equal(new Set(round.map((q) => q.target.id)).size, count);
        for (const q of round) {
          if (q.kind === "written") assert.fail("Wrong question type");
          assert.ok(["work", "composer", "section", "theme", "feature"].includes(q.kind));
          assert.ok(q.options.length >= 2 && q.options.length <= 4);
          assert.equal(q.options.filter((x) => x.id === q.answer.id).length, 1);
          assert.equal(new Set(q.options.map((x) => x.id)).size, q.options.length);
          assert.equal(new Set(q.options.map((x) => x.label[language])).size, q.options.length);
        }
      }
    }
  }
});

test("composer choices have correct composer identity, not clip identity", () => {
  const round = createListeningRound(mockExpanded, { difficulty: "medium", count: 28, mode: "composer", language: "lv" }, rng(4));
  assert.equal(round.length, 28);
  for (const q of round) {
    if (q.kind === "written") assert.fail();
    assert.equal(q.options.length, 2);
    assert.deepEqual(new Set(q.options.map((option) => option.label.lv)), new Set(["Klods Debisī", "Moriss Ravēls"]));
    assert.equal(q.answer.id, q.target.composer.id);
  }
  assert.equal(round.filter((q) => q.target.composer.id === RAVEL.id).length, 16);
});

test("easy has two choices; when testing theme, Boléro themes cannot substitute for one another", () => {
  const pool = [find("rav-bolero-1"), find("rav-bolero-2"), find("rav-jeux")];
  const round = createListeningRound(pool, { difficulty: "easy", count: 10, mode: "theme", language: "lv" }, rng(0));
  assert.equal(round.length, 2);
  assert.ok(!availableQuizModes(pool, "lv").includes("composer"));
  for (const q of round) {
    if (q.kind === "written") assert.fail();
    assert.equal(q.kind, "theme");
    assert.equal(q.options.length, 2);
    assert.notEqual(q.options.find((item) => item.id !== q.answer.id)?.label.lv, q.answer.label.lv);
    assert.equal(q.answer.id, q.target.theme?.id);
  }
});

test("hard rounds don't present choices; unverified clips don't enter rounds", () => {
  const unplayable = { ...find("deb-voiles"), clips: [] };
  const playable = find("rav-bolero-2");
  const round = createListeningRound([unplayable, playable], { difficulty: "hard", count: 10, mode: "mixed", language: "lv" }, rng(2));
  assert.equal(round.length, 1);
  assert.equal(round[0].target.id, playable.id);
  assert.equal(round[0].kind, "written");
  assert.ok(!("options" in round[0]));
});

test("full and partial answers are deterministic in tenths; incomplete titles and surnames aren't auto-full", () => {
  const target = find("rav-bolero-1");
  const full = { composer: "moriss ravels", work: " Boléro! ", theme: "pirmā tēma" };
  assert.equal(gradeListeningAnswer(target, full).tenths, 10);
  assert.equal(gradeListeningAnswer(target, { ...full, composer: "Ravels" }).tenths, 9);
  assert.equal(gradeListeningAnswer(target, { ...full, theme: "2. tēma" }).tenths, 7);
  assert.equal(gradeListeningAnswer(target, { composer: "Claude Debussy", work: "Bolero by Ravel", theme: "11" }).tenths, 0);
  assert.equal(gradeListeningAnswer(find("deb-fille"), { composer: "Клод Дебюсси", work: "La fille aux cheveux de lin" }).tenths, 10);
  assert.equal(gradeListeningAnswer(find("deb-fille"), { composer: "Debisī", work: "La fille aux cheveux de lin" }).tenths, 9);
  assert.equal(gradeListeningAnswer(find("rav-concerto-secondary"), {
    composer: "Maurice Ravel", work: "Concerto pour piano en sol majeur", section: "1", theme: "galvenā tēma",
  }).tenths, 9);
  assert.equal(formatListeningPoints(7, "lv"), "0,7");
  assert.equal(formatListeningPoints(73, "en"), "7.3");
  assert.equal(formatListeningPoints(1, "ru"), "0,1");
});

test("each target has a ten-tenths rubric and hosted sources carry metadata", () => {
  const ids = new Set(IMPRESSIONISM_TARGETS.map((t) => t.id));
  assert.equal(ids.size, 28);
  for (const target of [...CLASSIC_TARGETS, ...IMPRESSIONISM_TARGETS]) {
    assert.equal(writtenFields(target).reduce((sum, field) => sum + field.possible, 0), 10);
    for (const clip of target.clips) {
      assert.match(clip.path, /^\/maestro-listening\//);
      const bytes = readFileSync(new URL("../public" + clip.path, import.meta.url));
      assert.ok(bytes.length > 10_000 && bytes.length < 500_000);
      assert.ok(bytes.toString("ascii", 0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224));
      assert.ok(clip.credit && clip.url.startsWith("https://"));
    }
  }
});

test("XP is calculated from the completed score and rounds up at .65, not .50", async () => {
  const { listeningQuestionMax: max, listeningXpFromTenths: xp, roundListeningXp: round, scoreListeningRound } = await import("../lib/topic-listening-engine");
  assert.deepEqual(["easy", "medium", "hard"].map((x) => max(x as "easy" | "medium" | "hard")), [6, 8, 10]);
  assert.equal(round(364), 3);
  assert.equal(round(365), 4);
  assert.equal(round(350), 3);
  assert.equal(round(399), 4);
  assert.equal(xp(7), 3);
  assert.equal(xp(16), 8);
  assert.equal(xp(0), 0);
  const qs = createListeningRound(CLASSIC_TARGETS, { difficulty: "medium", count: 10, mode: "composer", language: "lv" }, rng(8));
  const records = qs.map((q, idx) => q.kind === "written" || idx === 3 ? { kind: "skip" } as const : {
    kind: "choice" as const, id: idx === 0 ? q.options.find((item) => item.id !== q.answer.id)!.id : q.answer.id,
  });
  assert.deepEqual(scoreListeningRound(qs, records, "medium"), { points: 16, possible: 24, xp: 8 });
  assert.equal(scoreListeningRound(qs, [{ kind: "choice", id: "fake" }, ...records.slice(1)], "medium"), null);
  assert.equal(scoreListeningRound(qs, records.slice(1), "medium"), null);
});

test("sealed server round binds account, configuration, expiry and replay identity", async () => {
  const { issueListeningToken, newListeningSession, readListeningToken, reconstructListeningRound } = await import("../lib/topic-listening-session");
  const session = newListeningSession("example-user", { pack: "classic", difficulty: "hard", language: "lv", mode: "mixed", amount: "all" }, 100000);
  const token = issueListeningToken(session, "test-secret");
  const restored = readListeningToken(token, "example-user", "test-secret", 200000)!;
  assert.equal(restored.id, session.id);
  assert.deepEqual(reconstructListeningRound(restored), reconstructListeningRound(session));
  assert.equal(readListeningToken(token, "other-account", "test-secret", 200000), null);
  assert.equal(readListeningToken(token, "example-user", "bad-key", 200000), null);
  assert.equal(readListeningToken(token, "example-user", "test-secret", 10_000_000), null);
  const [payload, tag] = token.split(".");
  const forged = { ...session, config: { ...session.config, amount: 10 } };
  assert.notEqual(Buffer.from(JSON.stringify(forged)).toString("base64url"), payload);
  assert.equal(readListeningToken(Buffer.from(JSON.stringify(forged)).toString("base64url") + "." + tag, "example-user", "test-secret", 200000), null);
});
