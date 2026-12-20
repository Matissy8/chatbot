import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowDown, ArrowRight, AudioLines, BookOpen, Check, Layers, ListMusic, Music2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { SITE_URL } from "@/lib/site";
import { IntervalDemo } from "@/components/landing/IntervalDemo";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Dzirdes treniņi, solfedžo un mūzikas teorija",
  description: "Trenē muzikālo dzirdi, atkārto mūzikas terminus un atpazīsti skaņdarbus pēc dzirdes. Izmēģini trīs intervālus bez reģistrācijas.",
  alternates: { canonical: SITE_URL },
};

const paths = [
  { icon: AudioLines, theme: "ear", label: "SOLFEDŽO", title: "Sadzirdi intervālu", description: "Atšķir mazu tercu no lielas un tīru kvartu no kvintas. Noklausies vēlreiz, ja šaubies.", example: "Divas notis → viena atbilde" },
  { icon: Layers, theme: "terms", label: "MŪZIKAS TEORIJA", title: "Atceries terminus", description: "Trenē itāļu apzīmējumus ar kartītēm un dueli. Ja jūk piano un pianissimo, meklē nozīmi vārdnīcā.", example: "piano → klusi" },
  { icon: ListMusic, theme: "works", label: "MŪZIKAS LITERATŪRA", title: "Atpazīsti skaņdarbu", description: "Atceries komponistu, skaņdarbu un tēmu pēc dzirdētā fragmenta. Sāc, piemēram, ar Debisī un Ravelu.", example: "Fragments → komponists un darbs" },
] as const;

const questions = [
  { question: "Vai vajag kontu?", answer: "Nē, sākumlapā vari izpildīt visus trīs parauga uzdevumus bez konta. Lai saglabātu savu progresu, izveido bezmaksas kontu." },
  { question: "Vai vajag mikrofonu?", answer: "Šim paraugam mikrofonu nevajag. Maestro tikai atskaņo notis. Ieslēdz skaņu vai izmanto austiņas." },
  { question: "Kam Maestro paredzēts?", answer: "Galvenokārt mūzikas skolu audzēkņiem, kuri grib atkārtot solfedžo, mūzikas teoriju un literatūru arī starp stundām. Pamēģināt var ikviens." },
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
    <div className={styles.landing} lang="lv">
      <a className={styles.skip} href="#galvenais">Pāriet uz saturu</a>
      <header className={styles.header}>
        <div className={styles.shell + " " + styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Maestro sākumlapa">
            <Image src="/maestro-app-icon.png" width={38} height={38} alt="" priority />
            Maestro
          </Link>
          <nav aria-label="Sākumlapas navigācija" className={styles.nav}>
            <a href="#trenini">Treniņi</a>
            <a href="#jautajumi">Biežākie jautājumi</a>
          </nav>
          <Link href="/login" className={styles.login}>Pieslēgties <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </header>

      <main id="galvenais" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="landing-heading">
          <div className={styles.shell + " " + styles.heroInner}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}><Music2 size={16} aria-hidden="true" /> Mūzikas skolas treniņi latviski</p>
              <h1 id="landing-heading">Trenē dzirdi.<br /><span>Atpazīsti mūziku.</span></h1>
              <p className={styles.lead}>Atšķir intervālus, atkārto itāļu apzīmējumus un mācies atpazīt skaņdarbus pēc dzirdes. Sāc ar trim īsiem uzdevumiem savā tempā.</p>
              <a className={styles.primary} href="#izmegini">Izmēģini dzirdes treniņu <ArrowDown size={18} aria-hidden="true" /></a>
              <ul className={styles.proofList}>
                <li><Check size={17} aria-hidden="true" /> Bez konta</li>
                <li><Check size={17} aria-hidden="true" /> Bez mikrofona</li>
                <li><Check size={17} aria-hidden="true" /> Savā tempā</li>
              </ul>
            </div>
            <IntervalDemo />
          </div>
        </section>

        <section id="trenini" className={styles.shell + " " + styles.paths} aria-labelledby="paths-heading">
          <p className={styles.kicker}>01 / TRENIŅI</p>
          <h2 id="paths-heading">Ko atkārtosi šodien?</h2>
          <p className={styles.sectionLead}>Izvēlies pēc tā, kas šobrīd jūk, nevis pēc tā, cik daudz laika tev ir.</p>
          <div className={styles.cards}>
            {paths.map(({ icon: Icon, theme, label, title, description, example }) => (
              <article key={theme} className={styles.card} data-theme={theme}>
                <div className={styles.cardIcon}><Icon size={22} aria-hidden="true" /></div>
                <p className={styles.cardLabel}>{label}</p>
                <h3>{title}</h3>
                <p>{description}</p>
                <p className={styles.example}>{example}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="jautajumi" className={styles.faq} aria-labelledby="faq-heading">
          <div className={styles.shell + " " + styles.faqInner}>
            <div>
              <p className={styles.kicker}>02 / PIRMS SĀC</p>
              <h2 id="faq-heading">Biežākie jautājumi</h2>
            </div>
            <div>
              {questions.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.shell + " " + styles.closing} aria-labelledby="closing-heading">
          <div className={styles.closingCard}>
            <div>
              <p className={styles.closingLabel}><BookOpen size={16} aria-hidden="true" /> Nākamais solis</p>
              <h2 id="closing-heading">Gribi turpināt pēc parauga?</h2>
              <p>Izveido bezmaksas kontu, lai piekļūtu treniņiem un saglabātu progresu.</p>
            </div>
            <Link href="/register" className={styles.primary}>Izveido bezmaksas kontu <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.shell + " " + styles.footerInner}>
          <span>Maestro · Skolēnu mācību uzņēmuma projekts</span>
          <Link href="/privacy">Privātuma politika</Link>
        </div>
      </footer>
    </div>
  );
}
