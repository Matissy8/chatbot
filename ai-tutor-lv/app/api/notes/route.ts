import { MUSIC_SUBJECTS } from "@/lib/music-subjects";
import {
  UUID_REGEX,
  requireRegisteredUser,
  resolveOwnedChatId,
} from "@/lib/music/api-helpers";

export const runtime = "nodejs";

const NOTE_COLUMNS = "id, chat_id, subject, title, content, is_pinned, created_at, updated_at";
const DEFAULT_SUBJECT = "Mūzikas teorija";
const MAX_TITLE = 160;
const MAX_CONTENT = 12_000;
const NO_STORE = { "Cache-Control": "no-store" };

function serverError(error: unknown, message: string) {
  console.error(message, error);
  return Response.json({ error: message }, { status: 500, headers: NO_STORE });
}

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function firstLineTitle(content: string): string {
  return (
    content
      .replace(/[#*`>_]/g, "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean)
      ?.slice(0, 80) || "Mūzikas piezīme"
  );
}

export async function GET(req: Request) {
  try {
    const auth = await requireRegisteredUser("Piezīmju skatīšanai nepieciešams reģistrēts konts.");
    if (auth instanceof Response) return auth;
    const { supabase, user } = auth;

    const url = new URL(req.url);
    const subject = (url.searchParams.get("subject") ?? "").trim();
    // Commas, parentheses and quotes would change the meaning of the PostgREST filter below.
    const term = (url.searchParams.get("q") ?? "").replace(/[%_\\*,()"]/g, " ").trim().slice(0, 80);

    let query = supabase
      .from("saved_notes")
      .select(NOTE_COLUMNS)
      .eq("user_id", user.id)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100);

    if (subject && subject !== "all") query = query.eq("subject", subject);
    if (term.length >= 2) query = query.or(`title.ilike.%${term}%,content.ilike.%${term}%`);

    const { data, error } = await query;
    if (error) throw error;
    return Response.json({ notes: data ?? [] }, { headers: NO_STORE });
  } catch (error) {
    return serverError(error, "Neizdevās ielādēt piezīmes.");
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRegisteredUser("Piezīmju saglabāšanai nepieciešams reģistrēts konts.");
    if (auth instanceof Response) return auth;
    const { supabase, user } = auth;

    const body = await readJson(req);
    if (!body) return Response.json({ error: "Nederīgs pieprasījuma saturs." }, { status: 400 });

    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content) return Response.json({ error: "Piezīmes saturs nevar būt tukšs." }, { status: 400 });

    const rawTitle = typeof body.title === "string" ? body.title.trim() : "";
    const subject = MUSIC_SUBJECTS.some((item) => item.name === body.subject)
      ? (body.subject as string)
      : DEFAULT_SUBJECT;
    const chatId = await resolveOwnedChatId(supabase, body.chatId);

    const { data, error } = await supabase
      .from("saved_notes")
      .insert({
        user_id: user.id,
        chat_id: chatId,
        subject,
        title: (rawTitle || firstLineTitle(content)).slice(0, MAX_TITLE),
        content: content.slice(0, MAX_CONTENT),
      })
      .select("id, title, subject, created_at")
      .single();
    if (error) throw error;

    return Response.json({ note: data }, { status: 201, headers: NO_STORE });
  } catch (error) {
    return serverError(error, "Neizdevās saglabāt piezīmi.");
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await requireRegisteredUser("Piezīmju rediģēšanai nepieciešams reģistrēts konts.");
    if (auth instanceof Response) return auth;
    const { supabase, user } = auth;

    const body = await readJson(req);
    if (!body) return Response.json({ error: "Nederīgs pieprasījuma saturs." }, { status: 400 });

    const id = typeof body.id === "string" ? body.id : "";
    if (!UUID_REGEX.test(id)) return Response.json({ error: "Nederīgs piezīmes ID." }, { status: 400 });

    const updates: { is_pinned?: boolean; title?: string } = {};
    if (typeof body.isPinned === "boolean") updates.is_pinned = body.isPinned;
    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim().slice(0, MAX_TITLE);
    }
    if (Object.keys(updates).length === 0) {
      return Response.json({ error: "Nav datu atjaunināšanai." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("saved_notes")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id");
    if (error) throw error;
    if (!data?.length) return Response.json({ error: "Piezīme nav atrasta." }, { status: 404 });

    return Response.json({ updated: true }, { headers: NO_STORE });
  } catch (error) {
    return serverError(error, "Neizdevās atjaunināt piezīmi.");
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await requireRegisteredUser("Piezīmju dzēšanai nepieciešams reģistrēts konts.");
    if (auth instanceof Response) return auth;
    const { supabase, user } = auth;

    const id = new URL(req.url).searchParams.get("id") ?? "";
    if (!UUID_REGEX.test(id)) return Response.json({ error: "Nederīgs piezīmes ID." }, { status: 400 });

    const { data, error } = await supabase
      .from("saved_notes")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id");
    if (error) throw error;
    if (!data?.length) return Response.json({ error: "Piezīme nav atrasta." }, { status: 404 });

    return Response.json({ deleted: true }, { headers: NO_STORE });
  } catch (error) {
    return serverError(error, "Neizdevās izdzēst piezīmi.");
  }
}
