import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Headphones, Layers, ListMusic } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { SITE_URL } from "@/lib/site";
import { IntervalDemo } from "@/components/landing/IntervalDemo";

export const metadata: Metadata = {
  title: "Dzirdes treniņi, solfedžo un mūzikas teorija",
  description: "Trenē muzikālo dzirdi, atkārto mūzikas terminus un atpazīsti skaņdarbus pēc dzirdes. Izmēģini pirmo intervālu bez reģistrācijas.",
  alternates: { canonical: SITE_URL },
};

const features = [
  { icon: Headphones, title: "Trenē dzirdi", description: "Noklausies divas notis, atpazīsti intervālu un uzreiz pārbaudi atbildi." },
  { icon: Layers, title: "Iemācies apzīmējumus", description: "Atrodi termina nozīmi vārdnīcā un nostiprini to ar kartītēm vai itāļu terminu dueli." },
  { icon: ListMusic, title: "Atpazīsti skaņdarbus", description: "Klausies tēmas un mācies tās atšķirt. Sāc, piemēram, ar Debisī un Ravelu." },
];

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

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-primary" aria-label="Maestro sākumlapa">
            <Image src="/maestro-mark.svg" width={38} height={38} alt="" priority />
            Maestro
          </Link>
          <Link href="/login" className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
            Pieslēgties
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-12 sm:px-8">
        <section className="grid items-center gap-8 py-12 md:grid-cols-[1.15fr_1fr] md:gap-12 md:py-18">
          <div className="space-y-5">
            <p className="text-sm font-semibold text-primary">Solfedžo un mūzikas teorija latviski</p>
            <h1 className="max-w-[13ch] text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl">
              Trenē dzirdi arī starp stundām
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Atpazīsti intervālus un skaņdarbus, atkārto terminus un gatavojies mūzikas skolas pārbaudes darbiem savā tempā.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#izmegini" className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                Izmēģini vienu intervālu
              </a>
              <Link href="/register" className="rounded-xl px-5 py-3 text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary">
                Izveido bezmaksas kontu
              </Link>
            </div>
          </div>
          <IntervalDemo />
        </section>

        <section className="border-t border-border pt-9" aria-labelledby="features-heading">
          <h2 id="features-heading" className="text-2xl font-semibold tracking-tight">Ko vari trenēt Maestro?</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="min-w-0 rounded-2xl border border-border bg-card p-5 text-card-foreground">
                <Icon className="mb-3 size-5 text-primary" aria-hidden="true" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-sm text-muted-foreground sm:px-8">
          <span>Maestro · Skolēnu mācību uzņēmuma projekts</span>
          <Link className="underline underline-offset-4" href="/privacy">Privātuma politika</Link>
        </div>
      </footer>
    </div>
  );
}
