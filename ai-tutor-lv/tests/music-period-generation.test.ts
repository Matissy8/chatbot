import assert from "node:assert/strict";
import { test } from "node:test";
import { validateMusicalPeriod } from "../lib/music/harmony-validator";
import { generateValidatedPeriod } from "../lib/music/period-generator";
import type { MusicalPeriodData, PeriodMeasure, PeriodNote, PeriodRequirements } from "../lib/music/period-types";

const requirements: PeriodRequirements = {
  mode: "satb_period",
  keyNameLv: "C-dur",
  timeSignature: "4/4",
  lengthBars: 8,
  cadenceType: "authentic",
  level: "intermediate",
  includeSeventhChords: true,
};

type Voicing = readonly [string, string, string, string, string];

function bar(measureNumber: number, ...chords: Voicing[]): PeriodMeasure {
  function notes(index: 0 | 1 | 2 | 3): PeriodNote[] {
    return chords.map((chord) => ({
      step: chord[index][0] as PeriodNote["step"],
      accidental: "",
      octave: Number(chord[index][1]),
      duration: chords.length === 2 ? "h" : "w",
      ...(index === 0 ? { harmonicFunction: chord[4] } : {}),
    }));
  }
  return { measureNumber, bass: notes(0), tenor: notes(1), alto: notes(2), soprano: notes(3) };
}

function fixture(): MusicalPeriodData {
  return {
    ...requirements,
    mode: "satb_period", keyNameLv: "C-dur", vexflowKeySignature: "C",
    timeSignature: "4/4", lengthBars: 8, cadenceType: "authentic", level: "intermediate",
    title: "Pārbaudes periods", descriptionLv: "Pusbeigu kadence un pilnā autentiskā kadence",
    measures: [
      bar(1, ["C3", "G3", "C4", "E4", "T"]),
      bar(2, ["F2", "F3", "C4", "A4", "S"]),
      bar(3, ["C3", "G3", "E4", "C5", "T"]),
      bar(4, ["G2", "G3", "D4", "H4", "D"]),
      bar(5, ["C3", "G3", "E4", "C5", "T"]),
      bar(6, ["H2", "G3", "D4", "F4", "D6/5"], ["C3", "G3", "C4", "E4", "T"]),
      bar(7, ["F2", "C4", "F4", "A4", "S"], ["G2", "C4", "E4", "C5", "K6/4"]),
      bar(8, ["G2", "D4", "F4", "H4", "D7"], ["C3", "C4", "E4", "C5", "T"]),
    ],
  };
}

test("C-dur SATB: SDK accepts the nonempty accidental enum; all four voices decode and pass harmony checks", async (t) => {
  const score = fixture();
  const providerScore = JSON.stringify(score).replaceAll('"accidental":""', '"accidental":"natural"');
  const fetch = t.mock.method(globalThis, "fetch", async (_input: Parameters<typeof globalThis.fetch>[0], options?: RequestInit) => {
    const serialized = JSON.parse(String(options?.body));
    const branches = serialized.generationConfig.responseSchema.properties.measures.items.properties;
    for (const voice of ["soprano", "alto", "tenor", "bass"]) {
      const values = branches[voice].items.properties.accidental.enum;
      // Model the upstream rejection reproduced in the production log.
      if (values.includes("")) {
        return Response.json({ error: { code: 400, message: "accidental.enum[0]: cannot be empty", status: "INVALID_ARGUMENT" } }, { status: 400 });
      }
      assert.deepEqual(values, ["natural", "#", "b", "##", "bb"]);
    }
    const prompt = serialized.contents[0].parts[0].text;
    assert.match(prompt, /D6\/5, D4\/3 vai D2/);
    return Response.json({ candidates: [{ content: { role: "model", parts: [{ text: providerScore }] }, finishReason: "STOP" }] });
  });

  const result = await generateValidatedPeriod(requirements, "mock-test-key");
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(result.attemptsUsed, 1);
  assert.deepEqual(result.period.measures, score.measures);
  assert.deepEqual(result.validation.errors, []);
  assert.equal(result.validation.checkedMeasures, 8);
});

test("D7 and its inversions allow the seventh and check the bass", () => {
  const validChords: Voicing[] = [
    ["G2", "D4", "F4", "H4", "D7"],
    ["H2", "G3", "D4", "F4", "D6/5"],
    ["D3", "G3", "H3", "F4", "D4/3"],
    ["F3", "G3", "H3", "D4", "D2"],
    ["F3", "G3", "H3", "D4", "D4/2"],
  ];
  for (const chord of validChords) {
    const score = fixture();
    score.measures[5] = bar(6, chord);
    const functionErrors = validateMusicalPeriod(score).errors.filter((issue) =>
      issue.measureNumber === 6 && issue.code.startsWith("FUNCTION_"));
    assert.deepEqual(functionErrors, [], chord[4]);
  }
  const score = fixture();
  score.measures[5].bass![0].harmonicFunction = "D4/3";
  assert.ok(validateMusicalPeriod(score).errors.some((issue) =>
    issue.measureNumber === 6 && issue.code === "FUNCTION_INVERSION"));
  const unresolved = fixture();
  unresolved.measures[5].soprano![1] = {
    ...unresolved.measures[5].soprano![1], step: "G",
  };
  assert.ok(validateMusicalPeriod(unresolved).errors.some((issue) =>
    issue.measureNumber === 6 && issue.code === "D7_SEVENTH_RESOLUTION"));
});
