import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { GUEST_COOKIE_NAME } from "@/lib/guest-mode";

// Only same-site paths are allowed, so the callback can never redirect to another origin.
function safeNextPath(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  // E-mail links (password reset) carry a next path; Google sign-in does not.
  const failure = NextResponse.redirect(`${origin}/login?error=${searchParams.has("next") ? "link" : "oauth"}`);

  const code = searchParams.get("code");
  if (!code || !isSupabaseConfigured()) return failure;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("OAuth code exchange failed:", error.message);
      return failure;
    }
  } catch (error) {
    console.error("OAuth callback failed:", error);
    return failure;
  }

  const success = NextResponse.redirect(`${origin}${safeNextPath(searchParams.get("next"))}`);
  success.cookies.delete(GUEST_COOKIE_NAME);
  return success;
}
