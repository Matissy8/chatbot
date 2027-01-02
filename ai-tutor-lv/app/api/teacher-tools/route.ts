import { generateText } from "ai";
import { describeGradeForAI, GRADE_LEVEL_RULES } from "@/lib/grade-levels";
import { aiRequestOptions, withLatvianStyle, cacheGet, cacheSet, getConfiguredModel, hasConfiguredAIProvider } from "@/lib/ai-provider";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { apiErrorResponse } from "@/lib/api-error";
import { cancelReservation, confirmReservation, reserveDailyUsage } from "@/lib/usage-reservation";
import { resolveSelectedLanguage } from "@/lib/music/detect-language";
import { buildOutputLanguageInstruction } from "@/lib/music/tutor-modes";
import { localizedTeacherFallback, teacherGradeLabel } from "@/lib/music/teacher-localization";

export const runtime = "nodejs";
export const maxDuration = 60;

const RESOURCE_CACHE_TTL_MS = 60 * 60 * 1000;

const resourceTypes = ["lesson-plan", "worksheet", "quiz"] as const;
type ResourceType = (typeof resourceTypes)[number];
const resourceLabels: Record<ResourceType, string> = {
  "lesson-plan": "45 minūšu stundas plānu",
  worksheet: "drukājamu darba lapu ar atbilžu atslēgu",
  quiz: "pārbaudes darbu ar atbilžu atslēgu",
};

async function handlePost(request: Request) {
  let body: { topic?: unknown; type?: unknown; grade?: unknown; subject?: unknown; language?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Pieprasījuma dati nav derīgi." }, { status: 400 });
  }

  const topic = typeof body.topic === "string" ? body.topic.trim() : "";
  const type = body.type;
  const grade = typeof body.grade === "string" ? body.grade.trim() : "";
  const subject = typeof body.subject === "string" && body.subject.trim() ? body.subject.trim().slice(0, 80) : "Vispārīgs mācību priekšmets";
  if (topic.length < 2 || topic.length > 160 || !resourceTypes.includes(type as ResourceType) || grade.length > 32) {
    return Response.json({ error: "Norādi tēmu, materiāla veidu un derīgu klašu līmeni." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const isGuest = isGuestModeEnabled() && cookieStore.get(GUEST_COOKIE_NAME)?.value === "1";
  let userId: string | null = null;
  let profileLanguage: unknown;
  if (!isGuest) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ error: "Sesija ir beigusies. Pieslēdzies vēlreiz." }, { status: 401 });
    userId = user.id;
    if (body.language !== "lv" && body.language !== "en" && body.language !== "ru") {
      const { data: profile } = await supabase.from("profiles").select("language").eq("id", user.id).maybeSingle();
      profileLanguage = profile?.language;
    }
  }

  const resourceType = type as ResourceType;
  const language = resolveSelectedLanguage(body.language, profileLanguage);
  const fallbackGrade = teacherGradeLabel(grade, language);
  const fallback = () => localizedTeacherFallback(resourceType, topic, fallbackGrade, language);
  const prompt = `Sagatavo ${resourceLabels[resourceType]}. Ievēro izvēlēto atbildes valodu. Priekšmets: ${subject}. Tēma: ${topic}. Klašu līmenis: ${grade ? describeGradeForAI(grade) : "vispārīgs"}. ${GRADE_LEVEL_RULES}\n\nPrasības: lieto skaidru, drukāšanai piemērotu Markdown struktūru. Materiālam jābūt pedagoģiski korektam un vecumam atbilstošam. Iekļauj konkrētus uzdevumus, nevis tikai tukšas norādes. ${resourceType === "quiz" || resourceType === "worksheet" ? "Pievieno skolotājam paredzētu atbilžu atslēgu un īsus vērtēšanas kritērijus." : "Iekļauj mērķus, laika sadalījumu, mācību aktivitātes un diferencēšanas ieteikumus."}`;

  let content: string;
  let isFallback = false;
  const cacheKey = `teacher|v2|${language}|${resourceType}|${subject}|${grade}|${topic.toLowerCase()}`;
  const cached = !isGuest ? cacheGet(cacheKey) : undefined;
  if (cached) {
    content = cached;
  } else if (userId && hasConfiguredAIProvider()) {
    const reservation = await reserveDailyUsage(userId);
    if (reservation instanceof Response) return reservation;
    let reservationSettled = reservation.reservationId === null;
    try {
      const { text } = await generateText({
        model: getConfiguredModel(),
        ...aiRequestOptions(50_000, 2500, request.signal),
        system: [language === "lv" ? withLatvianStyle("Tu esi pieredzējis Latvijas skolotājs un mācību materiālu redaktors. Veido precīzus, praktiskus un iekļaujošus materiālus.") : "You are an experienced teacher and editor of educational materials for Latvian schools. Create accurate, practical, inclusive materials.", buildOutputLanguageInstruction(language)].join(" "),
        prompt,
      });
      if (!text.trim()) throw new Error("Empty AI response");
      if (reservation.reservationId) {
        if (!await confirmReservation(reservation.admin, reservation.reservationId)) {
          return Response.json({ error: "Neizdevās apstiprināt dienas limita rezervāciju. Mēģini vēlreiz." }, { status: 504 });
        }
        reservationSettled = true;
      }
      content = text;
      cacheSet(cacheKey, content, RESOURCE_CACHE_TTL_MS);
    } catch (error) {
      console.error("Teacher material AI generation failed:", error);
      isFallback = true;
      content = fallback();
    } finally {
      // A failed generation falls back to the offline template and must not use up the daily limit.
      if (reservation.reservationId && !reservationSettled) await cancelReservation(reservation.admin, reservation.reservationId);
    }
  } else {
    isFallback = true;
    content = fallback();
  }

  return Response.json({ content, type: resourceType, topic, isFallback });
}

export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    return apiErrorResponse(error, "Neizdevās izveidot mācību materiālu. Mēģini vēlreiz.");
  }
}
