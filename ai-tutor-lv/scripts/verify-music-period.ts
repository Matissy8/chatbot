import assert from "node:assert/strict";
import { validateMusicalPeriod } from "../lib/music/harmony-validator";
import {
  periodDurationToVexFlow,
  toMidi,
  type MusicalPeriodData,
  type PeriodMeasure,
  type PeriodNote,
} from "../lib/music/period-types";
import {
  getNoteSequenceSchedule,
  midiToFrequency,
  noteTokenToMidi,
} from "../lib/music-audio";
import {
  detectExplicitLanguageOverride,
  detectTextLanguage,
  resolveReplyLanguage,
} from "../lib/music/detect-language";

function whole(step: "C" | "D" | "E" | "F" | "G" | "A" | "H", octave: number, accidental: "" | "#" | "b" = "", functionLabel?: string): PeriodNote {
  return {
    step,
    accidental,
    octave,
    duration: "w",
    ...(functionLabel ? { harmonicFunction: functionLabel } : {}),
  };
}

function satbMeasure(
  number: number,
  chord: { soprano: PeriodNote; alto: PeriodNote; tenor: PeriodNote; bass: PeriodNote },
  functionLabel: string
): PeriodMeasure {
  chord.bass.harmonicFunction = functionLabel;
  return {
    measureNumber: number,
    soprano: [chord.soprano],
    alto: [chord.alto],
    tenor: [chord.tenor],
    bass: [chord.bass],
  };
}

function cMajorPeriod(): MusicalPeriodData {
  const measures = [
    satbMeasure(1, { soprano: whole("G", 4), alto: whole("E", 4), tenor: whole("C", 4), bass: whole("C", 3) }, "T"),
    satbMeasure(2, { soprano: whole("C", 5), alto: whole("F", 4), tenor: whole("C", 4), bass: whole("G", 2) }, "S"),
    satbMeasure(3, { soprano: whole("G", 4), alto: whole("E", 4), tenor: whole("C", 4), bass: whole("C", 3) }, "T"),
    satbMeasure(4, { soprano: whole("G", 4), alto: whole("D", 4), tenor: whole("H", 3), bass: whole("G", 2) }, "D"),
    satbMeasure(5, { soprano: whole("G", 4), alto: whole("E", 4), tenor: whole("C", 4), bass: whole("C", 3) }, "T"),
    satbMeasure(6, { soprano: whole("A", 4), alto: whole("F", 4), tenor: whole("C", 4), bass: whole("F", 2) }, "S"),
    satbMeasure(7, { soprano: whole("F", 4), alto: whole("D", 4), tenor: whole("H", 3), bass: whole("G", 2) }, "D7"),
    satbMeasure(8, { soprano: whole("G", 4), alto: whole("E", 4), tenor: whole("C", 4), bass: whole("C", 3) }, "T"),
  ];
  return {
    title: "C-dur tests",
    mode: "satb_period",
    keyNameLv: "C-dur",
    vexflowKeySignature: "C",
    timeSignature: "4/4",
    lengthBars: 8,
    cadenceType: "authentic",
    level: "intermediate",
    descriptionLv: "Testperiods",
    measures,
  };
}

const contraryPeriod = cMajorPeriod();
contraryPeriod.measures[0] = satbMeasure(
  1,
  { soprano: whole("G", 4), alto: whole("E", 4), tenor: whole("C", 4), bass: whole("C", 3) },
  "T"
);
contraryPeriod.measures[1] = satbMeasure(
  2,
  { soprano: whole("C", 4), alto: whole("F", 4), tenor: whole("D", 4), bass: whole("G", 3) },
  "D"
);
const contraryResult = validateMusicalPeriod(contraryPeriod);
assert.equal(
  contraryResult.errors.some((issue) => issue.code.startsWith("PARALLEL")),
  false,
  "Pretējās kustības kvintas/oktāvas nedrīkst kļūt par paralēlismu"
);

const parallelPeriod = cMajorPeriod();
parallelPeriod.measures[1] = satbMeasure(
  2,
  { soprano: whole("A", 4), alto: whole("F", 4), tenor: whole("D", 4), bass: whole("D", 3) },
  "S"
);
const parallelResult = validateMusicalPeriod(parallelPeriod);
assert.equal(
  parallelResult.errors.some((issue) =>
    ["PARALLEL_FIFTHS", "PARALLEL_OCTAVES", "PARALLEL_UNISONS"].includes(issue.code)
  ),
  true,
  "Vienvirziena kvinta/oktāva/prīma jānoķer"
);

const aMinorD7: MusicalPeriodData = {
  title: "a-moll D7 tests",
  mode: "satb_period",
  keyNameLv: "a-moll",
  vexflowKeySignature: "Am",
  timeSignature: "4/4",
  lengthBars: 8,
  cadenceType: "authentic",
  level: "intermediate",
  descriptionLv: "Harmoniskā a-moll",
  measures: cMajorPeriod().measures.map((measure, index) => {
    const number = index + 1;
    if (number === 7) {
      return satbMeasure(
        number,
        { soprano: whole("H", 4), alto: whole("D", 4), tenor: whole("G", 3, "#"), bass: whole("E", 3) },
        "D7"
      );
    }
    if (number === 8) {
      return satbMeasure(
        number,
        { soprano: whole("C", 5), alto: whole("C", 4), tenor: whole("A", 3), bass: whole("A", 2) },
        "T"
      );
    }
    return satbMeasure(
      number,
      { soprano: whole("A", 4), alto: whole("E", 4), tenor: whole("C", 4), bass: whole("A", 2) },
      "T"
    );
  }),
};
const minorResult = validateMusicalPeriod(aMinorD7);
assert.equal(
  minorResult.errors.some((issue) => issue.code === "D7_SEVENTH_RESOLUTION" || issue.code === "LEADING_TONE_RESOLUTION"),
  false,
  "Harmoniskā a-moll D7 septīmai un vadošajam tonim jāatrisinās"
);

const minorVII7 = structuredClone(aMinorD7);
minorVII7.measures[6] = satbMeasure(
  7,
  { soprano: whole("D", 5), alto: whole("F", 4), tenor: whole("H", 3), bass: whole("G", 2, "#") },
  "VII7"
);
minorVII7.measures[7] = satbMeasure(
  8,
  { soprano: whole("C", 5), alto: whole("E", 4), tenor: whole("A", 3), bass: whole("A", 2) },
  "T"
);
const viiResult = validateMusicalPeriod(minorVII7);
assert.equal(
  viiResult.errors.some((issue) => issue.code === "VII7_SEVENTH_RESOLUTION" || issue.code === "LEADING_TONE_RESOLUTION"),
  false,
  `Harmoniskā a-moll VII7 jāatrisinās pareizi: ${viiResult.errors.map((issue) => `${issue.code}: ${issue.messageLv}`).join("; ")}`
);

const badSequence = cMajorPeriod();
badSequence.measures[6] = structuredClone(badSequence.measures[7]);
badSequence.measures[6].measureNumber = 7;
badSequence.measures[7].measureNumber = 7;
const sequenceResult = validateMusicalPeriod(badSequence);
assert.equal(
  sequenceResult.errors.some((issue) => issue.code === "MEASURE_SEQUENCE"),
  true,
  "Atkārtots takts numurs jānoķer"
);

assert.deepEqual(
  periodDurationToVexFlow("h.", false),
  { baseDuration: "h", vexDuration: "h", dotted: true }
);
assert.deepEqual(
  periodDurationToVexFlow("q.", true),
  { baseDuration: "q", vexDuration: "qr", dotted: true }
);
assert.deepEqual(
  periodDurationToVexFlow("8", true),
  { baseDuration: "8", vexDuration: "8r", dotted: false }
);

assert.equal(noteTokenToMidi("C"), 60);
assert.equal(noteTokenToMidi("D"), 62);
assert.equal(noteTokenToMidi("E"), 64);
assert.equal(noteTokenToMidi("F"), 65);
assert.equal(noteTokenToMidi("G"), 67);
assert.equal(noteTokenToMidi("A"), 69);
assert.equal(noteTokenToMidi("H"), 71);
assert.equal(noteTokenToMidi("B"), 70);
assert.equal(noteTokenToMidi("Bb"), 70);
assert.equal(noteTokenToMidi("Hb"), 70);
assert.equal(noteTokenToMidi("do"), 60);
assert.equal(noteTokenToMidi("si"), 71);

const cMajor = ["C", "E", "G"].map((step) => toMidi({ step: step as "C" | "E" | "G", accidental: "", octave: 4 }));
assert.deepEqual(cMajor, [60, 64, 67]);
assert.equal(midiToFrequency(69), 440);

const g7 = [
  toMidi({ step: "G", accidental: "", octave: 4 }),
  toMidi({ step: "H", accidental: "", octave: 4 }),
  toMidi({ step: "D", accidental: "", octave: 5 }),
  toMidi({ step: "F", accidental: "", octave: 4 }),
];
assert.deepEqual(g7, [67, 71, 74, 65]);

const amD7 = [
  toMidi({ step: "E", accidental: "", octave: 4 }),
  toMidi({ step: "G", accidental: "#", octave: 4 }),
  toMidi({ step: "H", accidental: "", octave: 4 }),
  toMidi({ step: "D", accidental: "", octave: 5 }),
];
assert.deepEqual(amD7, [64, 68, 71, 74]);

const sequence = getNoteSequenceSchedule("C-D-E");
assert.equal(sequence.length, 3);
assert.deepEqual(
  sequence.map((item) => item.startTime),
  [0, 0.72, 1.44]
);

assert.equal(detectTextLanguage("Paskaidro šo akordu", "en"), "lv");
assert.equal(detectTextLanguage("Explain this chord", "lv"), "en");
assert.equal(detectTextLanguage("Объясни этот аккорд", "lv"), "ru");
assert.equal(detectExplicitLanguageOverride("Please answer in Latvian"), "lv");
assert.equal(detectExplicitLanguageOverride("atbildi angliski"), "en");
assert.equal(detectExplicitLanguageOverride("ответь по-русски"), "ru");
assert.equal(resolveReplyLanguage("D7 please explain in English", "lv"), "en");
assert.equal(resolveReplyLanguage("Kas ir D7?", "en"), "lv");

console.log("Mūzikas perioda pārbaudes veiksmīgas.");
