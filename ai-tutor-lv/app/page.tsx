import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { SITE_URL } from "@/lib/site";
import { INTERFACE_LANGUAGE_COOKIE, interfaceMetadata, readInterfaceLanguage } from "@/lib/interface-language";
import { PublicHome } from "@/components/landing/PublicHome";

export async function generateMetadata(): Promise<Metadata> {
  const language = readInterfaceLanguage((await cookies()).get(INTERFACE_LANGUAGE_COOKIE)?.value);
  return {
    title: interfaceMetadata[language].landing,
    description: { lv: "Trenē muzikālo dzirdi, atkārto mūzikas terminus un atpazīsti skaņdarbus pēc dzirdes. Izmēģini trīs intervālus bez reģistrācijas.", en: "Train your ear, review musical terms and identify works by listening. Try three intervals without signing up.", ru: "Развивай музыкальный слух, повторяй термины и узнавай произведения на слух. Попробуй три интервала без регистрации." }[language],
    alternates: { canonical: SITE_URL },
  };
}

export default async function HomePage() {
  const cookieStore = await cookies();
  if (isGuestModeEnabled() && cookieStore.get(GUEST_COOKIE_NAME)?.value === "1") redirect("/chat");

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed_at")
        .eq("id", user.id)
        .maybeSingle();
      redirect(profile?.onboarding_completed_at ? "/chat" : "/onboarding");
    }
  }

  return <PublicHome />;
}
