import { cookies } from "next/headers";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { createClient } from "@/lib/supabase/server";

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getGeminiApiKey(): string | undefined {
  const value = process.env.GEMINI_API_KEY?.trim();
  return value && !/your-|replace|placeholder|example|changeme/i.test(value)
    ? value
    : undefined;
}

// Paid AI resources are blocked for guests (403) and for expired sessions (401).
export async function requireRegisteredUser(
  guestMessage: string
): Promise<{ supabase: SupabaseClient; user: User } | Response> {
  const cookieStore = await cookies();
  if (isGuestModeEnabled() && cookieStore.get(GUEST_COOKIE_NAME)?.value === "1") {
    return Response.json({ error: guestMessage }, { status: 403 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    return Response.json(
      { error: "Sesija ir beigusies. Pieslēdzies vēlreiz." },
      { status: 401 }
    );
  }
  return { supabase, user };
}

// Returns the chat id only when it belongs to the signed-in user (RLS hides other users' chats).
export async function resolveOwnedChatId(
  supabase: SupabaseClient,
  value: unknown
): Promise<string | null> {
  if (typeof value !== "string" || !UUID_REGEX.test(value)) return null;
  const { data } = await supabase
    .from("chats")
    .select("id")
    .eq("id", value)
    .maybeSingle();
  return data?.id ?? null;
}
