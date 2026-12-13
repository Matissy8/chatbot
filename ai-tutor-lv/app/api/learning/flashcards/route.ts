import { reviewRpcForFlashcard } from "@/lib/flashcards-catalog";
import { apiErrorResponse } from "@/lib/api-error";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type ProgressRow = { card_id: string; known_count: number; review_count: number };

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ error: "Sesija ir beigusies. Pieslēdzies vēlreiz." }, { status: 401 });

    const progress: ProgressRow[] = [];
    // The catalog can reach or exceed the default PostgREST response limit.
    const pageSize = 250;
    let after: string | null = null;
    while (true) {
      const base = supabase
        .from("flashcard_progress")
        .select("card_id, known_count, review_count")
        .eq("user_id", user.id)
        .order("card_id")
        .limit(pageSize);
      const { data, error }: { data: ProgressRow[] | null; error: { message: string } | null } = after ? await base.gt("card_id", after) : await base;
      if (error) {
        console.error("Flashcard progress load failed:", error);
        return Response.json({ error: "Neizdevās ielādēt kartīšu progresu." }, { status: 503 });
      }
      if (!data?.length) break;
      const next: string | undefined = data.at(-1)?.card_id;
      if (!next || next === after) break;
      progress.push(...data);
      after = next;
    }
    return Response.json({ progress }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiErrorResponse(error, "Neizdevās ielādēt kartīšu progresu.");
  }
}

export async function POST(request: Request) {
  try {
    let body: { cardId?: unknown; knew?: unknown };
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Kartītes vērtējums nav derīgs." }, { status: 400 });
    }

    const rpc = typeof body.cardId === "string" ? reviewRpcForFlashcard(body.cardId) : null;
    if (!rpc || typeof body.knew !== "boolean") {
      return Response.json({ error: "Kartītes vērtējums nav derīgs." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return Response.json({ error: "Sesija ir beigusies. Pieslēdzies vēlreiz." }, { status: 401 });

    const { data, error } = await supabase.rpc(rpc, {
      p_card_id: body.cardId,
      p_knew: body.knew,
    });
    if (error) {
      console.error("Flashcard review could not be saved:", error);
      return Response.json({ error: "Neizdevās saglabāt kartītes progresu." }, { status: 503 });
    }
    const result = Array.isArray(data) ? data[0] : data;
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiErrorResponse(error, "Neizdevās saglabāt kartītes progresu.");
  }
}
