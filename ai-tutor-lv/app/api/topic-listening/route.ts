import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { issueListeningToken, newListeningSession, readListeningToken, reconstructListeningRound } from "@/lib/topic-listening-session";
import { PACK_IDS, QUIZ_MODES, ROUND_LEVELS } from "@/lib/topic-listening-packs";
import { scoreListeningRound } from "@/lib/topic-listening-engine";
import { apiErrorResponse } from "@/lib/api-error";

export const runtime = "nodejs";

const writtenField = z.string().max(180).optional();
const answer = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("skip") }),
  z.strictObject({ kind: z.literal("choice"), id: z.string().min(1).max(80) }),
  z.strictObject({ kind: z.literal("written"), fields: z.strictObject({
    composer: writtenField, work: writtenField, section: writtenField, theme: writtenField,
  }).refine((fields) => Object.values(fields).some((value) => value?.trim())) }),
]);
const bodySchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("start"), config: z.strictObject({
    pack: z.enum(PACK_IDS), difficulty: z.enum(ROUND_LEVELS), language: z.enum(["lv", "en", "ru"]),
    mode: z.enum(QUIZ_MODES), amount: z.union([z.literal(10), z.literal("all")]),
  }) }),
  z.strictObject({ action: z.literal("finish"), token: z.string().max(1000), answers: z.array(answer).min(1).max(30) }),
]);

const noStore = { "Cache-Control": "private, no-store" };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: noStore });

async function readBody(request: Request) {
  const limit = 32_000;
  if (!request.body || Number(request.headers.get("content-length")) > limit) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  try { return JSON.parse(text + decoder.decode()) as unknown; } catch { return null; }
}

export async function POST(request: Request) {
  try {
    if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Nederīgs formāts." }, 415);
    if (request.headers.get("sec-fetch-site") === "cross-site") return reply({ error: "Nederīgs pieprasījums." }, 403);
    const parsed = bodySchema.safeParse(await readBody(request));
    if (!parsed.success) return reply({ error: "Nederīgi viktorīnas dati." }, 400);
    const body = parsed.data;
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return reply({ error: "Pieslēdzies, lai saglabātu XP." }, 401);
    const secret = process.env.TOPIC_QUIZ_SIGNING_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!secret || !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) return reply({ error: "XP saglabāšana pašlaik nav pieejama." }, 503);
    if (body.action === "start") {
      const session = newListeningSession(user.id, body.config);
      if (!reconstructListeningRound(session).length) return reply({ error: "Šim komplektam nav pieejamu fragmentu." }, 422);
      return reply({ seed: session.seed, token: issueListeningToken(session, secret) });
    }
    const session = readListeningToken(body.token, user.id, secret);
    if (!session) return reply({ error: "Raunds ir beidzies. Sāc jaunu raundu." }, 410);
    const summary = scoreListeningRound(reconstructListeningRound(session), body.answers, session.config.difficulty);
    if (!summary) return reply({ error: "Atbildes neatbilst šim raundam." }, 400);

    const admin = createAdminClient();
    const { data, error: awardError } = await admin.rpc("record_topic_listening_xp", {
      p_round_id: session.id,
      p_user_id: user.id,
      p_points_tenths: summary.points,
      p_possible_tenths: summary.possible,
    });
    const row = Array.isArray(data) ? data[0] : data;
    if (awardError || !row || !Number.isInteger(row.xp_awarded)) {
      console.error("Could not save listening XP:", awardError?.code);
      return reply({ error: "Neizdevās saglabāt XP. Mēģini vēlreiz." }, 503);
    }
    return reply({ points: row.points_tenths, possible: row.possible_tenths, xp: row.xp_awarded });
  } catch (error) {
    return apiErrorResponse(error, "Neizdevās apstrādāt viktorīnu.");
  }
}
