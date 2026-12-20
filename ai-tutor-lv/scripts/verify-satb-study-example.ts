import assert from "node:assert/strict";
import { validateMusicalPeriod } from "../lib/music/harmony-validator";
import { DURATION_TICKS, toMidi, type PeriodRequirements } from "../lib/music/period-types";
import { createSatbStudyExample, matchesSatbStudyExample, matchesSatbStudyResult } from "../lib/music/satb-study-example";
import { generateValidatedPeriod } from "../lib/music/period-generator";

async function run() {
  const request: PeriodRequirements = {
    mode: "satb_period", keyNameLv: "C-dur", timeSignature: "4/4", lengthBars: 8,
    cadenceType: "authentic", level: "intermediate", includeSeventhChords: true,
  };
  assert.equal(matchesSatbStudyExample(request), true);
  for (const change of [
    { mode: "bass_only" }, { keyNameLv: "a-moll" }, { timeSignature: "3/4" },
    { lengthBars: 16 }, { cadenceType: "plagal" }, { level: "high_school" },
    { includeSeventhChords: false }, { customPrompt: "Pievieno neapoliešu sekstakordu" },
  ] satisfies Array<Partial<PeriodRequirements>>) {
    assert.equal(matchesSatbStudyExample({ ...request, ...change }), false);
  }

  const stored = createSatbStudyExample();
  const report = validateMusicalPeriod(stored, request);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
  assert.equal(matchesSatbStudyResult(stored), true);
  assert.equal(stored.measures.length, 8);
  for (const m of stored.measures) {
    for (const v of ["soprano", "alto", "tenor", "bass"] as const) {
      assert.equal(m[v]?.reduce((sum, n) => sum + DURATION_TICKS[n.duration], 0), 16);
    }
  }
  assert.equal(stored.measures[3].bass?.at(-1)?.harmonicFunction, "D");
  assert.deepEqual(stored.measures[7].bass?.map((n) => n.harmonicFunction), ["K6/4", "D7", "T"]);
  assert.deepEqual(stored.measures[7].soprano?.map(toMidi), [76, 74, 72]);
  assert.deepEqual(stored.measures[5].bass?.map(toMidi), [47, 48]);
  assert.deepEqual(stored.measures[5].alto?.map(toMidi), [65, 64]);

  const originalFetch = globalThis.fetch;
  try {
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      // A non-retryable example emulates the observed upstream error class without a real request.
      return Response.json({ error: { code: 400, message: "Invalid request", status: "INVALID_ARGUMENT" } }, { status: 400 });
    };
    const missingKey = await generateValidatedPeriod(request, undefined);
    assert.equal(calls, 0);
    assert.equal(missingKey.attemptsUsed, 0);
    assert.equal(missingKey.validation.isValid, true);
    assert.match(missingKey.period.descriptionLv, /Gatavs mācību paraugs/);

    const providerError = await generateValidatedPeriod(request, "local-test-key");
    assert.equal(calls, 1);
    assert.equal(providerError.attemptsUsed, 1);
    assert.deepEqual(providerError.period, missingKey.period);

    const respond = (text: string) => Response.json({
      candidates: [{ content: { role: "model", parts: [{ text }] }, finishReason: "STOP" }],
    });
    globalThis.fetch = async () => respond("malformed period");
    assert.equal((await generateValidatedPeriod(request, "local-test-key")).period.title, stored.title);

    const candidate = createSatbStudyExample();
    candidate.title = "Derīgs imitēts Gemini variants";
    candidate.descriptionLv = "Atšķirīgs pirmās takts ritms testa atbildē.";
    for (const voice of ["bass", "tenor", "alto", "soprano"] as const) {
      const first = candidate.measures[0][voice]![0];
      candidate.measures[0][voice] = [{ ...first, duration: "h" }, { ...first, duration: "h" }];
    }
    assert.notDeepEqual(candidate.measures, stored.measures);
    assert.deepEqual(validateMusicalPeriod(candidate, request).errors, []);

    const withoutPitch = [
      { label: "midpoint D without H", bar: 3, voice: "tenor", at: 0, replacement: { step: "G", octave: 3 } },
      { label: "D6/5 without F", bar: 5, voice: "alto", at: 0, replacement: { step: "G", octave: 4 } },
      { label: "terminal D7 without F", bar: 7, voice: "alto", at: 1, replacement: { step: "G", octave: 4 } },
    ] as const;
    for (const { label, bar, voice, at, replacement } of withoutPitch) {
      const malformed = structuredClone(stored);
      malformed.title = label;
      Object.assign(malformed.measures[bar][voice]![at], replacement);
      assert.equal(validateMusicalPeriod(malformed, request).isValid, true, `general validator reproduced the gap: ${label}`);
      assert.equal(matchesSatbStudyResult(malformed), false, label);
      globalThis.fetch = async () => respond(JSON.stringify(malformed));
      const recovered = await generateValidatedPeriod(request, "local-test-key");
      assert.deepEqual(recovered.period, stored, label);
      assert.equal(recovered.validation.isValid, true);
    }
    globalThis.fetch = async () => respond(JSON.stringify({ ...candidate, measures: [] }));
    assert.equal((await generateValidatedPeriod(request, "local-test-key")).period.title, stored.title);
    globalThis.fetch = async () => respond(JSON.stringify({ ...candidate, measures: candidate.measures.slice(0, 7) }));
    assert.equal((await generateValidatedPeriod(request, "local-test-key")).period.title, stored.title);
    globalThis.fetch = async () => respond(JSON.stringify({ ...candidate, keyNameLv: "a-moll" }));
    assert.equal((await generateValidatedPeriod(request, "local-test-key")).period.title, stored.title);

    globalThis.fetch = async () => respond(JSON.stringify(candidate));
    assert.equal((await generateValidatedPeriod(request, "local-test-key")).period.title, candidate.title);

    const twoFour = await generateValidatedPeriod({ ...request, timeSignature: "2/4" }, undefined);
    assert.equal(twoFour.period.timeSignature, "2/4");
    assert.equal(twoFour.validation.isValid, true);
    assert.equal(twoFour.attemptsUsed, 0);
    await assert.rejects(() => generateValidatedPeriod({ ...request, customPrompt: "Pievieno neapoliešu sekstakordu" }, undefined), /GEMINI_API_KEY/);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

void run().then(() => console.log("SATB settings, voice leading and provider fallback checks passed.")).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
