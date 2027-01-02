"use client";

import Image from "next/image";
import { useState } from "react";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import Link from "next/link";
import { ArrowDown, ArrowRight, AudioLines, BookOpen, Check, Layers, ListMusic, Music2 } from "lucide-react";
import { IntervalDemo } from "@/components/landing/IntervalDemo";
import styles from "@/app/page.module.css";

const paths = [
  { icon: AudioLines, theme: "ear", label: "SOLFEDŽO", title: "Sadzirdi intervālu", description: "Atšķir mazo tercu no lielās un tīro kvartu no tīrās kvintas. Noklausies vēlreiz, ja šaubies.", example: "Divas notis → viena atbilde" },
  { icon: Layers, theme: "terms", label: "MŪZIKAS TEORIJA", title: "Atceries terminus", description: "Trenē itāļu apzīmējumus ar kartītēm un dueli. Ja jūk piano un pianissimo, meklē nozīmi vārdnīcā.", example: "piano → klusi" },
  { icon: ListMusic, theme: "works", label: "MŪZIKAS LITERATŪRA", title: "Atpazīsti skaņdarbu", description: "Atceries komponistu, skaņdarbu un tēmu pēc dzirdētā fragmenta. Sāc, piemēram, ar Debisī un Ravēlu.", example: "Fragments → komponists un darbs" },
] as const;

const questions = [
  { question: "Vai vajag kontu?", answer: "Nē, sākumlapā vari izpildīt visus trīs parauga uzdevumus bez konta. Lai saglabātu savu progresu, izveido bezmaksas kontu." },
  { question: "Vai vajag mikrofonu?", answer: "Šim paraugam mikrofonu nevajag. Maestro tikai atskaņo notis. Ieslēdz skaņu vai izmanto austiņas." },
  { question: "Kam Maestro paredzēts?", answer: "Galvenokārt mūzikas skolu audzēkņiem, kuri grib atkārtot solfedžo, mūzikas teoriju un literatūru arī starp stundām. Pamēģināt var ikviens." },
];

export function PublicHome({ explicit = false }: { explicit?: boolean }) {
  const { language, changeLanguage } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const [languageError, setLanguageError] = useState(false);
  const selectLanguage = async (value: typeof language) => {
    setLanguageError(false);
    try { await changeLanguage(value); } catch { setLanguageError(true); }
  };
  return (
    <div className={styles.landing} lang={language}>
      <a className={styles.skip} href="#galvenais">{tr("Pāriet uz saturu")}</a>
      <header className={styles.header}>
        <div className={styles.shell + " " + styles.headerInner}>
          <Link href={explicit ? "/sakumlapa" : "/"} className={styles.brand} aria-label={tr("Maestro sākumlapa")}>
            <Image src="/maestro-app-icon.png" width={38} height={38} alt="" priority />
            Maestro
          </Link>
          <nav aria-label={tr("Sākumlapas navigācija")} className={styles.nav}>
            <a href="#trenini">{tr("Treniņi")}</a>
            <a href="#jautajumi">{tr("Biežākie jautājumi")}</a>
          </nav>
          <div className={styles.headerActions}>
            <div role="group" aria-label={tr("Valodas izvēle")} className="flex items-center gap-1">{(["lv", "en", "ru"] as const).map(lang => <button key={lang} type="button" aria-label={lang === "lv" ? "Latviešu" : lang === "en" ? "English" : "Русский"} lang={lang} aria-pressed={lang === language} onClick={() => void selectLanguage(lang)} className="rounded px-2 min-h-[44px] text-xs aria-pressed:bg-muted">{lang.toUpperCase()}</button>)}</div>
            {languageError && <p role="alert" className="text-xs">{tr("Neizdevās saglabāt valodas izvēli.")}</p>}
            <Link href="/help" className={styles.helpLink}>{tr("Pamācība")}</Link>
            <Link href={explicit ? "/chat" : "/login"} className={styles.login}>{tr(explicit ? "Atvērt Maestro" : "Pieslēgties")} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </header>

      <main id="galvenais" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="landing-heading">
          <div className={styles.shell + " " + styles.heroInner}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}><Music2 size={16} aria-hidden="true" />{tr("Mūzikas skolas treniņi")}</p>
              <h1 id="landing-heading">{tr("Trenē dzirdi.")}<br /><span>{tr("Atpazīsti mūziku.")}</span></h1>
              <p className={styles.lead}>{tr("Atšķir intervālus, atkārto itāļu apzīmējumus un mācies atpazīt skaņdarbus pēc dzirdes. Sāc ar trim īsiem uzdevumiem savā tempā.")}</p>
              <a className={styles.primary} href="#izmegini">{tr("Izmēģini dzirdes treniņu")}<ArrowDown size={18} aria-hidden="true" /></a>
              <ul className={styles.proofList}>
                <li><Check size={17} aria-hidden="true" />{tr("Bez konta")}</li>
                <li><Check size={17} aria-hidden="true" />{tr("Bez mikrofona")}</li>
                <li><Check size={17} aria-hidden="true" />{tr("Savā tempā")}</li>
              </ul>
            </div>
            <IntervalDemo />
          </div>
        </section>

        <section id="trenini" className={styles.shell + " " + styles.paths} aria-labelledby="paths-heading">
          <p className={styles.kicker}>{tr("01 / TRENIŅI")}</p>
          <h2 id="paths-heading">{tr("Ko atkārtosi šodien?")}</h2>
          <p className={styles.sectionLead}>{tr("Izvēlies pēc tā, kas šobrīd jūk, nevis pēc tā, cik daudz laika tev ir.")}</p>
          <div className={styles.cards}>
            {paths.map(({ icon: Icon, theme, label, title, description, example }) => (
              <article key={theme} className={styles.card} data-theme={theme}>
                <div className={styles.cardIcon}><Icon size={22} aria-hidden="true" /></div>
                <p className={styles.cardLabel}>{tr(label)}</p>
                <h3>{tr(title)}</h3>
                <p>{tr(description)}</p>
                <p className={styles.example}>{tr(example)}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="jautajumi" className={styles.faq} aria-labelledby="faq-heading">
          <div className={styles.shell + " " + styles.faqInner}>
            <div>
              <p className={styles.kicker}>{tr("02 / PIRMS SĀC")}</p>
              <h2 id="faq-heading">{tr("Biežākie jautājumi")}</h2>
            </div>
            <div>
              {questions.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{tr(question)}</summary>
                  <p>{tr(answer)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.shell + " " + styles.closing} aria-labelledby="closing-heading">
          <div className={styles.closingCard}>
            <div>
              <p className={styles.closingLabel}><BookOpen size={16} aria-hidden="true" />{tr("Nākamais solis")}</p>
              <h2 id="closing-heading">{tr("Gribi turpināt pēc parauga?")}</h2>
              <p>{tr(explicit ? "Atver Maestro, lai turpinātu treniņus. Ja neesi pieslēdzies, vispirms atvērsies pieteikšanās lapa." : "Izveido bezmaksas kontu, lai piekļūtu treniņiem un saglabātu progresu.")}</p>
            </div>
            <Link href={explicit ? "/chat" : "/register"} className={styles.primary}>{tr(explicit ? "Atvērt Maestro" : "Izveido bezmaksas kontu")} <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.shell + " " + styles.footerInner}>
          <span>{tr("Maestro · Skolēnu mācību uzņēmuma projekts")}</span>
          <Link href="/privacy">{tr("Privātuma politika")}</Link>
        </div>
      </footer>
    </div>
  );
}
