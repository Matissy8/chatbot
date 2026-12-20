import { fullPeriodRequirements, projectPeriod } from "./period-projection";
import { composeCheckedPeriod } from "./period-composer";
import { PHRASE_ENDING_DESCRIPTION, readPeriodConditions } from "./period-conditions";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { checkRequestedPeriodConditions, validateMusicalPeriod } from "./harmony-validator";
import { createSatbStudyExample, matchesSatbStudyExample, matchesSatbStudyResult } from "./satb-study-example";
import {
  mapLatvianKeyToVexFlow,
  type PeriodMeasure,
  type PeriodNote,
  type MusicalPeriodData,
  type PeriodRequirements,
  type ValidationReport,
} from "./period-types";

const MAX_SELF_CORRECTION_ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 25_000;
const EXAMPLE_ATTEMPT_TIMEOUT_MS = 12_000;
// The API route allows 60 s; a new correction round is only started while enough time is left for it.
const NEW_ATTEMPT_DEADLINE_MS = 30_000;

const NOTE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    step: {
      type: Type.STRING,
      enum: ["C", "D", "E", "F", "G", "A", "H"],
    },
    accidental: {
      type: Type.STRING,
      // Gemini rejects empty enum members; the app still uses "" for natural notes.
      enum: ["natural", "#", "b", "##", "bb"],
    },
    octave: { type: Type.INTEGER },
    duration: {
      type: Type.STRING,
      enum: ["w", "h.", "h", "q.", "q", "8.", "8", "16"],
    },
    isRest: { type: Type.BOOLEAN },
    tieToNext: { type: Type.BOOLEAN },
    harmonicFunction: { type: Type.STRING },
    figuredBass: { type: Type.STRING },
  },
  required: ["step", "accidental", "octave", "duration"],
};

const MEASURE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    measureNumber: { type: Type.INTEGER },
    soprano: { type: Type.ARRAY, items: NOTE_SCHEMA },
    alto: { type: Type.ARRAY, items: NOTE_SCHEMA },
    tenor: { type: Type.ARRAY, items: NOTE_SCHEMA },
    bass: { type: Type.ARRAY, items: NOTE_SCHEMA },
    cadenceLabel: { type: Type.STRING },
  },
  required: ["measureNumber"],
};

const PERIOD_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    mode: {
      type: Type.STRING,
      enum: ["soprano_only", "bass_only", "satb_period"],
    },
    keyNameLv: { type: Type.STRING },
    vexflowKeySignature: { type: Type.STRING },
    timeSignature: {
      type: Type.STRING,
      enum: ["2/4", "3/4", "4/4", "3/8", "6/8"],
    },
    lengthBars: { type: Type.INTEGER },
    cadenceType: {
      type: Type.STRING,
      enum: ["authentic", "plagal", "deceptive"],
    },
    level: {
      type: Type.STRING,
      enum: ["elementary", "intermediate", "high_school"],
    },
    descriptionLv: { type: Type.STRING },
    measures: {
      type: Type.ARRAY,
      items: MEASURE_SCHEMA,
    },
  },
  required: [
    "title",
    "mode",
    "keyNameLv",
    "vexflowKeySignature",
    "timeSignature",
    "lengthBars",
    "cadenceType",
    "level",
    "descriptionLv",
    "measures",
  ],
};

function buildSystemInstruction(req: PeriodRequirements): string {
  const conditions = readPeriodConditions(req);
  const voiceRules = "PILNS ČETRBALSĪGS PERIODS (SATB): aizpildi visas 4 balsis ('soprano', 'alto', 'tenor', 'bass') katrā taktī. Pie basa notīm norādi harmonisko funkciju (harmonicFunction) un ciparu basa apzīmējumu (figuredBass). Nepārkrusto balsis, nepieļauj paralēlas kvintas, oktāvas un prīmas. S–A un A–T atstarpe ne lielāka par oktāvu. Atrisini septīmu lejup un dominantes vadošo toni uz toniku. Ja izmanto DD vai DD7, dubultdominantes vadošais tonis atrisinās augšup dominantes pamattonī; DD7 septīma virzās lejup.";


  return `Tu esi Latvijas mūzikas skolas un mūzikas vidusskolas harmonijas un solfedžo pedagogs.
Izveido precīzu, muzikālu ${req.lengthBars ?? 8} taktu periodu (4+4 vai 8+8 taktis).

NOŠU KODĒŠANAS NOTEIKUMI:
1. Latvijas sistēma: step vienmēr ir no ["C","D","E","F","G","A","H"].
   - Nots bez alterācijas jāraksta ar accidental="natural". Dabiskais Si ir step="H", accidental="natural".
   - Si-bemols (B) ir step="H", accidental="b".
   - Atslēgas zīmju alterācijas OBLIGĀTI norādi arī katras nots laukā accidental (piem., G-dur skaņkārtā F# raksti kā step="F", accidental="#").
   - Minora dominantē obligāti paaugstini VII pakāpi (piem., a-moll -> G#, d-moll -> C#).
2. Taktsmērs un ilgumi: katras aktīvās balss ilgumu summai katrā taktī precīzi jāatbilst taktsmēram (${req.timeSignature ?? "4/4"}).
3. Kadences:
   - Pirmā teikuma beigās (${(req.lengthBars ?? 8) / 2}. taktī): ${PHRASE_ENDING_DESCRIPTION[conditions.middle]}.
   - Otrā teikuma beigās (${req.lengthBars ?? 8}. taktī): ${PHRASE_ENDING_DESCRIPTION[conditions.final]}.
   - Saglabā abas kadences faktiskajās notīs, ne tikai aprakstā. Ja ir tikai soprāns vai bass, raksti prasītajai harmonijai atbilstošu melodisko līniju.
   ${conditions.tetrachord ? `- Iekļauj vienā balsī${conditions.tetrachordVoice ? ` (${conditions.tetrachordVoice})` : ""} četras blakus skaņupakāpes: pustonis–tonis–tonis augšup vai tonis–tonis–pustonis lejup. Neuzskatīt frīģisko tetrahordu par frīģisku kadenci.` : ""}
4. Tekstā (descriptionLv) nekad nelieto LaTeX ($...$, \\frac, ^). Raksti T5/3, K6/4, D7, VII7, H, B tīrā tekstā.
5. ${voiceRules}`;
}

export interface PeriodGenerationResult {
  period: MusicalPeriodData;
  validation: ValidationReport;
  attemptsUsed: number;
}

type ProviderNote = Omit<PeriodNote, "accidental"> & {
  accidental: PeriodNote["accidental"] | "natural";
};
type ProviderMeasure = Omit<PeriodMeasure, "soprano" | "alto" | "tenor" | "bass"> &
  Partial<Record<"soprano" | "alto" | "tenor" | "bass", ProviderNote[]>>;

function decodeNote(note: ProviderNote): PeriodNote {
  return { ...note, accidental: note.accidental === "natural" ? "" : note.accidental };
}

function parsePeriod(rawText: string, requirements: PeriodRequirements): MusicalPeriodData {
  const { measures, ...metadata } = JSON.parse(rawText) as Omit<MusicalPeriodData, "measures"> & {
    measures: ProviderMeasure[];
  };
  if (!Array.isArray(measures) || measures.length === 0) {
    throw new Error("Gemini atgrieza periodu bez taktīm.");
  }
  const parsed: MusicalPeriodData = {
    ...metadata,
    measures: measures.map(({ soprano, alto, tenor, bass, ...measure }) => ({
      ...measure,
      soprano: soprano?.map(decodeNote),
      alto: alto?.map(decodeNote),
      tenor: tenor?.map(decodeNote),
      bass: bass?.map(decodeNote),
    })),
  };

  parsed.mode = requirements.mode;
  if (requirements.timeSignature) parsed.timeSignature = requirements.timeSignature;
  if (requirements.lengthBars) parsed.lengthBars = requirements.lengthBars;
  parsed.vexflowKeySignature = mapLatvianKeyToVexFlow(
    parsed.keyNameLv,
    parsed.vexflowKeySignature
  );
  return parsed;
}

export class PeriodStageUnavailableError extends Error {
  constructor() {
    super("Neizdevās salikt pārbaudītu periodu šai pakāpei. Mēģini vēlreiz vai izvēlies citu tonalitāti.");
  }
}

export async function generateValidatedPeriod(
  requirements: PeriodRequirements,
  apiKey: string | undefined
): Promise<PeriodGenerationResult> {
  if (requirements.generationStage) {
    const full = composeCheckedPeriod(fullPeriodRequirements(requirements), true);
    if (!full) throw new PeriodStageUnavailableError();
    return { period: projectPeriod(full, requirements.mode), validation: validateMusicalPeriod(full), attemptsUsed: 0 };
  }
  const fullReq = fullPeriodRequirements(requirements);
  const result = await generateFullPeriod(fullReq, apiKey, matchesSatbStudyExample(requirements));
  return result.validation.isValid
    ? { ...result, period: projectPeriod(result.period, requirements.mode) }
    : result;
}

async function generateFullPeriod(
  requirements: PeriodRequirements,
  apiKey: string | undefined,
  canUseExample: boolean
): Promise<PeriodGenerationResult> {
  const conditions = readPeriodConditions(requirements);
  const studyExample = (attemptsUsed: number): PeriodGenerationResult => {
    const period = createSatbStudyExample();
    const validation = validateMusicalPeriod(period, requirements);
    if (!validation.isValid) throw new Error("Saglabātais SATB paraugs nav derīgs.");
    return { period, validation, attemptsUsed };
  };

  if (!canUseExample) {
    const period = composeCheckedPeriod(requirements, true);
    if (period) return { period, validation: validateMusicalPeriod(period, requirements), attemptsUsed: 0 };
  }

  if (!apiKey) {
    if (canUseExample) return studyExample(0);
    throw new Error("Serverī nav konfigurēta GEMINI_API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const startedAt = Date.now();

  const userPrompt = `Izveido muzikālu periodu ar šādām prasībām:
- Režīms: ${requirements.mode}
- Tonalitāte: ${requirements.keyNameLv ?? "C-dur"}
- Taktsmērs: ${requirements.timeSignature ?? "4/4"}
- Taktu skaits: ${requirements.lengthBars ?? 8}
- Vidus kadence: ${PHRASE_ENDING_DESCRIPTION[conditions.middle]}
- Beigu kadence: ${PHRASE_ENDING_DESCRIPTION[conditions.final]} (JSON cadenceType: ${conditions.final})
- Grūtības līmenis: ${requirements.level ?? "intermediate"}
${requirements.level === "high_school" ? "- Veido attīstītu, kontrastējošu otro teikumu, izmanto II6 vai II6/5, K6/4, un vairāk nekā vienu harmonijas maiņu vismaz dažās taktīs. Ja izvirzītās prasības nesaskan, priekšroka lietotāja izvēlētajai kadencei un akordiem." : ""}
- Septakordi: ${requirements.includeSeventhChords !== false ? "iekļauj D7 un vismaz vienu tā apvērsumu (D6/5, D4/3 vai D2); II7 un VII7 nav obligāti" : "tikai trijskaņi un to apvērumi"}
${requirements.customPrompt ? `- Papildu prasības: ${requirements.customPrompt}` : ""}`;

  let currentPrompt = userPrompt;
  let lastPeriod: MusicalPeriodData | null = null;
  let lastValidation: ValidationReport | null = null;
  let attemptsUsed = 0;

  for (let attempt = 1; attempt <= MAX_SELF_CORRECTION_ATTEMPTS; attempt++) {
    if (attempt > 1 && Date.now() - startedAt > NEW_ATTEMPT_DEADLINE_MS) break;
    attemptsUsed = attempt;

    let period: MusicalPeriodData;
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: currentPrompt }] }],
        config: {
          systemInstruction: buildSystemInstruction(requirements),
          responseMimeType: "application/json",
          responseSchema: PERIOD_RESPONSE_SCHEMA,
          temperature: attempt === 1 ? 0.45 : 0.2,
          httpOptions: { timeout: canUseExample ? EXAMPLE_ATTEMPT_TIMEOUT_MS : ATTEMPT_TIMEOUT_MS },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error("Gemini atgrieza tukšu atbildi perioda ģenerēšanā.");
      }
      period = parsePeriod(rawText, requirements);
    } catch (error) {
      // A later correction round that fails should not discard an earlier usable (if imperfect) result.
      if (canUseExample) {
        console.warn("SATB provider response unavailable; using a validated study example.");
        return studyExample(attemptsUsed);
      }
      if (lastPeriod && lastValidation) break;
      throw error;
    }

    const validation = validateMusicalPeriod(period, requirements);
    if (period.cadenceType !== conditions.final) {
      validation.errors.push({ severity: "error", code: "CADENCE_TYPE", measureNumber: period.lengthBars, messageLv: "Perioda cadenceType jāatbilst prasītajai beigu kadencei." });
    }
    for (const issue of checkRequestedPeriodConditions(period, requirements, conditions)) {
      (issue.severity === "error" ? validation.errors : validation.warnings).push(issue);
    }
    validation.isValid = validation.errors.length === 0;
    lastPeriod = period;
    lastValidation = validation;

    if (validation.isValid && (!canUseExample || matchesSatbStudyResult(period))) {
      return { period, validation, attemptsUsed };
    }

    // Do not wait for multiple AI correction rounds when a verified exact-match example exists.
    if (canUseExample) return studyExample(attemptsUsed);

    const errorLines = validation.errors
      .slice(0, 12)
      .map((e, idx) => `${idx + 1}. [${e.code}] ${e.messageLv}`)
      .join("\n");

    currentPrompt = `${userPrompt}

Tavs iepriekšējais muzikālā perioda JSON pārkāpa šādus klasiskās harmonijas vai ritma likumus:
${errorLines}

Izlabo VISAS šīs kļūdas, saglabājot prasības (${requirements.mode}, ${period.keyNameLv}, ${period.timeSignature}, ${period.lengthBars} taktis). Pārbaudi katras takts nošu ilgumu summu un novērs paralēlās kvintas/oktāvas.

Iepriekšējais JSON:
${JSON.stringify(period)}`;
  }

  return {
    period: lastPeriod!,
    validation: lastValidation!,
    attemptsUsed,
  };
}
