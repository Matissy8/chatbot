import { PERIOD_STAGES } from "@/lib/music/period-stages";
import { canComposePeriod } from "@/lib/music/period-composer";
import { readPeriodConditions } from "@/lib/music/period-conditions";
import { apiErrorResponse } from "@/lib/api-error";
import {
  getGeminiApiKey,
  requireRegisteredUser,
  resolveOwnedChatId,
} from "@/lib/music/api-helpers";
import { generateValidatedPeriod, PeriodStageUnavailableError } from "@/lib/music/period-generator";
import { matchesSatbStudyExample } from "@/lib/music/satb-study-example";
import { PERIOD_KEY_OPTIONS } from "@/lib/music/period-types";
import type {
  CadenceType,
  MusicLevel,
  PeriodRequirements,
  PeriodStage,
  TimeSignature,
} from "@/lib/music/period-types";
import {
  cancelReservation,
  confirmReservation,
  reserveDailyUsage,
} from "@/lib/usage-reservation";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODES = ["soprano_only", "bass_only", "satb_period"] as const;
const TIME_SIGNATURES: readonly TimeSignature[] = ["2/4", "3/4", "4/4", "3/8", "6/8"];
const CADENCES: readonly CadenceType[] = ["authentic", "plagal", "deceptive"];
const LEVELS: readonly MusicLevel[] = ["elementary", "intermediate", "high_school"];

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export async function POST(req: Request) {
  try {
    const auth = await requireRegisteredUser(
      "Muzikālo periodu ģenerēšanai nepieciešams reģistrēts konts. Piesakies vai izveido profilu."
    );
    if (auth instanceof Response) return auth;
    const { supabase, user } = auth;

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return Response.json({ error: "Nederīgs pieprasījuma saturs." }, { status: 400 });
    }

    const mode = MODES.find((item) => item === body.mode);
    if (!mode) {
      return Response.json(
        { error: "Nederīgs perioda režīms. Izvēlies soprānu, basu vai SATB." },
        { status: 400 }
      );
    }

    const stage = [1, 2, 3, 4].includes(body.generationStage as number) ? body.generationStage as PeriodStage : undefined;
    if (body.generationStage !== undefined && !stage) {
      return Response.json({ error: "Izvēlies vienu no četrām treniņa pakāpēm." }, { status: 400 });
    }
    const requirements: PeriodRequirements = {
      mode,
      ...(stage ? { generationStage: stage } : {}),
      keyNameLv:
        typeof body.keyNameLv === "string" && PERIOD_KEY_OPTIONS.includes(body.keyNameLv as (typeof PERIOD_KEY_OPTIONS)[number])
          ? body.keyNameLv
          : "C-dur",
      timeSignature: pick(body.timeSignature, TIME_SIGNATURES, "4/4"),
      lengthBars: body.lengthBars === 16 ? 16 : 8,
      cadenceType: pick(body.cadenceType, CADENCES, "authentic"),
      level: pick(body.level, LEVELS, "intermediate"),
      includeSeventhChords: body.includeSeventhChords !== false,
      customPrompt:
        typeof body.customPrompt === "string" && body.customPrompt.trim()
          ? body.customPrompt.trim().slice(0, 300)
          : undefined,
    };

    if (stage && requirements.customPrompt) {
      return Response.json({ error: "Četrām treniņa pakāpēm ir fiksēti nosacījumi. Brīvajā režīmā vari ierakstīt savus." }, { status: 422 });
    }
    if (stage) {
      requirements.timeSignature = "4/4";
      requirements.lengthBars = PERIOD_STAGES[stage].bars;
      requirements.cadenceType = "authentic";
      requirements.level = stage === 1 ? "intermediate" : "high_school";
      requirements.includeSeventhChords = stage !== 1;
    }
    if (readPeriodConditions(requirements).final === "half") {
      return Response.json({ error: "Puskadenci pašlaik vari prasīt perioda vidū. Beigām izvēlies autentisko, plagālo vai pārtraukto kadenci." }, { status: 422 });
    }
    const apiKey = getGeminiApiKey();
    if (!apiKey && !matchesSatbStudyExample(requirements) && !canComposePeriod(requirements)) {
      return Response.json({ error: "Serverī nav konfigurēta GEMINI_API_KEY." }, { status: 503 });
    }

    const chatId = await resolveOwnedChatId(supabase, body.chatId);

    const reservation = await reserveDailyUsage(user.id);
    if (reservation instanceof Response) return reservation;
    const { admin, reservationId } = reservation;
    let settled = reservationId === null;

    try {
      const result = await generateValidatedPeriod(requirements, apiKey);

      if (!result.validation.isValid) {
        const first = result.validation.errors.find(issue => /CADENCE|PHRYGIAN|REQUESTED/.test(issue.code)) ?? result.validation.errors[0];
        return Response.json(
          { error: `Neizdevās izveidot derīgu periodu. ${first?.messageLv ?? "Mēģini vēlreiz."}` },
          { status: 422, headers: { "Cache-Control": "no-store" } }
        );
      }
      if (reservationId) {
        if (!(await confirmReservation(admin, reservationId))) {
          return Response.json(
            { error: "Neizdevās apstiprināt dienas limita rezervāciju. Periods netika saglabāts." },
            { status: 504, headers: { "Cache-Control": "no-store" } }
          );
        }
        settled = true;
      }

      const { data: savedRow, error: insertError } = await supabase
        .from("musical_periods")
        .insert({
          user_id: user.id,
          chat_id: chatId,
          mode: result.period.mode,
          key_name_lv: result.period.keyNameLv,
          time_signature: result.period.timeSignature,
          length_bars: result.period.lengthBars,
          cadence_type: result.period.cadenceType,
          level: result.period.level,
          requirements,
          notation_data: result.period,
          validation_report: result.validation,
          is_valid: result.validation.isValid,
          attempts_used: result.attemptsUsed,
        })
        .select("id")
        .single();
      if (insertError || !savedRow) {
        console.error("Failed to save generated period:", insertError);
        return Response.json(
          { error: "Neizdevās saglabāt uzģenerēto periodu datubāzē." },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        );
      }

      return Response.json(
        {
          periodId: savedRow.id,
          period: result.period,
          validation: result.validation,
          attemptsUsed: result.attemptsUsed,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    } finally {
      if (reservationId && !settled) await cancelReservation(admin, reservationId);
    }
  } catch (error) {
    if (error instanceof PeriodStageUnavailableError) {
      return Response.json({ error: error.message }, { status: 422, headers: { "Cache-Control": "no-store" } });
    }
    return apiErrorResponse(
      error,
      "Neizdevās uzģenerēt muzikālo periodu. Mēģini vēlreiz vai vienkāršo prasības."
    );
  }
}
