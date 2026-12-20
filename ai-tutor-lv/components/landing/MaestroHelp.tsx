"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, ListMusic } from "lucide-react";
import { useAppSession } from "@/components/providers/app-provider";
import type { Language } from "@/lib/i18n";
import styles from "@/app/page.module.css";

const routes = [
  { href: "/chat", icon: BookOpen },
  { href: "/audio-quiz", icon: Headphones },
  { href: "/audio-quiz", icon: ListMusic },
] as const;
const languages = { lv: "Latviešu", en: "English", ru: "Русский" } as const;

const copy = {
  lv: {
    skip: "Pāriet uz saturu", home: "Sākumlapa", app: "Atvērt Maestro", language: "Pamācības valoda",
    kicker: "Ātrais ceļvedis", title: "Kā lietot Maestro", intro: "Sāc ar vienu lietu, kas šodien jūk. Izvēlies, vai gribi saprast, trenēties vai sevi pārbaudīt.",
    access: "Uzdevumiem un čatam atver Maestro. Ja neesi pieslēdzies, tiks atvērta pieteikšanās lapa. Konts ļauj saglabāt progresu.",
    demo: "Izmēģini 3 intervālus bez konta",
    paths: [
      { title: "Mācies", time: "Apmēram 1 min", why: "Noskaidro, ko nozīmē kāds jēdziens.", example: "Čatā ieraksti: «Ar ko atšķiras maza un liela terca?»", action: "Atvērt čatu" },
      { title: "Trenējies", time: "Apmēram 3 min", why: "Iemācies atšķirt divas skaņas pēc dzirdes.", example: "Klausīšanās viktorīnā izvēlies «Dzirdes treniņš», tad «Intervāli» un «Viegla».", action: "Atvērt dzirdes treniņu sadaļu" },
      { title: "Pārbaudi sevi", time: "Apmēram 5 min", why: "Pārbaudi, vai atpazīsti skaņdarbu pēc fragmenta.", example: "Klausīšanās viktorīnā izvēlies «Tēmu viktorīna» un noklausies skaņdarba fragmentu. Pamēģini atpazīt, piemēram, Debisī vai Ravela darbu.", action: "Atvērt tēmu viktorīnas sadaļu" },
    ],
    terms: "Ja aizmirsies, ko nozīmē piano, atver Mūzikas kartītes un izvēlies «Vārdnīca».",
    cards: "Atvērt Mūzikas kartītes",
    map: "Dzirdes treniņš īsumā",
    rows: [
      { title: "Intervāli vai akordi", text: "Intervālā nosaki attālumu starp divām notīm. Akordā atpazīsti kopā skanošo nošu veidu." },
      { title: "Tonalitātē vai bez tonalitātes", text: "Tonalitātē vispirms skan kadence. Izvēlies līdz 7 diēziem vai bemoliem. 0 atslēgas zīmju joprojām ir tonalitāte: C-dur vai a-moll. Bez tonalitātes kadences nav." },
      { title: "Pa vienam vai Secībā", text: "Pa vienam atbildi pēc katra uzdevuma. Secībā skan 3, 5 vai 10 uzdevumi. Vari pats atskaņot visu virkni vēlreiz; iesniedz atbildes dzirdētajā secībā, pa vienai rindā." },
      { title: "Ko darīt, ja kļūdījies?", text: "Režīmā «Pa vienam» apskati atbildes un, ja piedāvāts, atkārto kļūdas. Režīmā «Secībā» rezultātu redzēsi pēc visas virknes iesniegšanas." },
    ],
  },
  en: {
    skip: "Skip to content", home: "Home", app: "Open Maestro", language: "Guide language",
    kicker: "Quick guide", title: "How to use Maestro", intro: "Start with one thing you find tricky. Choose whether to learn, practise or test yourself.",
    access: "Open Maestro for exercises and chat. If you’re signed out, you’ll see the sign-in page first. An account lets you save progress.",
    demo: "Try 3 intervals without an account",
    paths: [
      { title: "Learn", time: "About 1 minute", why: "Find out what a term means.", example: "Ask in chat: “What’s the difference between a minor and a major third?”", action: "Open chat" },
      { title: "Practise", time: "About 3 minutes", why: "Learn to tell two notes apart by ear.", example: "In Listening Quiz, select Ear Training, then Intervals and Easy.", action: "Open the ear training section" },
      { title: "Test yourself", time: "About 5 minutes", why: "Check whether you can recognise a work from an excerpt.", example: "In Listening Quiz, select Topic Quiz and listen to a clip. Try recognising a work by Debussy or Ravel.", action: "Open the topic quiz section" },
    ],
    terms: "Forgot what piano means? Open Music Flashcards and select Glossary.",
    cards: "Open Music Flashcards",
    map: "Ear training at a glance",
    rows: [
      { title: "Intervals or chords", text: "For an interval, identify the distance between two notes. For a chord, identify the type of chord sounded together." },
      { title: "In a key or without a key", text: "In a key, a cadence comes first. Choose up to seven sharps or flats. Zero signs still means C major or A minor. Without a key, there’s no cadence." },
      { title: "One at a time or In sequence", text: "In One at a time, answer after each item. In sequence gives you 3, 5 or 10 items. Replay the whole sequence yourself, then submit answers in order, one per line." },
      { title: "What if I make a mistake?", text: "In One at a time, review the answers and practise mistakes when offered. In sequence, results appear after you submit the whole sequence." },
    ],
  },
  ru: {
    skip: "Перейти к содержанию", home: "Главная", app: "Открыть Maestro", language: "Язык справки",
    kicker: "Краткое руководство", title: "Как пользоваться Maestro", intro: "Начни с того, что пока даётся трудно. Выбери: разобраться, потренироваться или проверить себя.",
    access: "Для заданий и чата открой Maestro. Если ты не вошёл, сначала откроется страница входа. Аккаунт позволяет сохранять прогресс.",
    demo: "Попробовать 3 интервала без аккаунта",
    paths: [
      { title: "Разберись", time: "Около 1 минуты", why: "Узнай, что означает термин.", example: "Спроси в чате: «Чем малая терция отличается от большой?»", action: "Открыть чат" },
      { title: "Потренируйся", time: "Около 3 минут", why: "Научись различать две ноты на слух.", example: "В викторине на слух выбери «Тренировка слуха», затем «Интервалы» и лёгкий уровень.", action: "Открыть раздел тренировки слуха" },
      { title: "Проверь себя", time: "Около 5 минут", why: "Проверь, узнаёшь ли ты произведение по фрагменту.", example: "В викторине на слух выбери «Тематическая викторина» и прослушай отрывок. Попробуй узнать произведение Дебюсси или Равеля.", action: "Открыть раздел тематической викторины" },
    ],
    terms: "Если забыл, что значит piano, открой музыкальные карточки и выбери «Словарь».",
    cards: "Открыть музыкальные карточки",
    map: "Кратко о тренировке слуха",
    rows: [
      { title: "Интервалы или аккорды", text: "В интервале определи расстояние между двумя нотами. В аккорде определи его тип по одновременно звучащим нотам." },
      { title: "В тональности или без тональности", text: "В тональности сначала звучит каденция. Выбери до семи диезов или бемолей. Ноль ключевых знаков означает до мажор или ля минор. Без тональности каденции нет." },
      { title: "По одному или Последовательность", text: "В первом режиме отвечай после каждого задания. В последовательности звучат 3, 5 или 10 заданий. Можно прослушать всю последовательность ещё раз, а затем отправить ответы по порядку, по одному в строке." },
      { title: "Что делать после ошибки?", text: "В режиме «По одному» просмотри ответы и повтори задания с ошибками, если такая возможность предложена. В последовательности результат появится после отправки всех ответов." },
    ],
  },
} as const;

const focus = "rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const action = "inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline " + focus;

export function MaestroHelp() {
  const { language: appLanguage } = useAppSession();
  const [picked, setPicked] = useState<Language | null>(null);
  const language = picked ?? appLanguage;
  const text = copy[language];
  return <div lang={language} className={styles.helpPage + " min-h-dvh bg-background text-foreground"}>
    <a href="#help-content" className={styles.skip}>{text.skip}</a>
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 sm:px-7">
        <Link href="/sakumlapa" aria-label={text.home} className={"inline-flex min-h-11 items-center gap-2 text-lg font-bold " + focus}>
          <Image src="/maestro-app-icon.png" alt="" width={32} height={32} className="rounded-lg" /> <span>Maestro</span>
        </Link>
        <div className="flex flex-wrap items-center gap-x-4">
          <label className="sr-only" htmlFor="help-language">{text.language}</label>
          <select id="help-language" value={language} onChange={(event) => setPicked(event.currentTarget.value as Language)}
            className={"min-h-11 max-w-32 rounded-md border border-border bg-background px-2 text-sm " + focus}>
            {Object.entries(languages).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
          <Link href="/chat" className={action}>{text.app} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </header>
    <main id="help-content" tabIndex={-1} className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-7 sm:py-10">
      <section aria-labelledby="help-title" className="space-y-3">
        <p className="text-sm font-bold text-primary">{text.kicker}</p>
        <h1 id="help-title" className="text-3xl font-bold tracking-tight sm:text-5xl">{text.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{text.intro}</p>
        <Link href="/sakumlapa#izmegini" className={action}>{text.demo} <ArrowRight size={16} aria-hidden="true" /></Link>
        <p className="max-w-3xl text-sm text-muted-foreground">{text.access}</p>
      </section>
      <div className="grid items-stretch gap-3 md:grid-cols-3">
        {text.paths.map((path, index) => {
          const { href, icon: Icon } = routes[index];
          return <section key={href + index} aria-labelledby={`help-path-${index}`} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
              <Icon size={20} aria-hidden="true" className="shrink-0 text-primary" />
              <span className="text-xs font-medium text-muted-foreground">{path.time}</span>
            </div>
            <h2 id={`help-path-${index}`} className="text-lg font-bold">{path.title}</h2>
            <p className="text-sm">{path.why}</p>
            <p className="text-sm text-muted-foreground">{path.example}</p>
            <Link href={href} className={action + " mt-auto text-sm"}>{path.action} <ArrowRight size={14} className="shrink-0" aria-hidden="true" /></Link>
          </section>;
        })}
      </div>
      <section aria-labelledby="help-ear-heading" className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <h2 id="help-ear-heading" className="text-xl font-bold">{text.map}</h2>
        <dl className="mt-3 grid gap-3 md:grid-cols-2">
          {text.rows.map(row => <div key={row.title} className="border-t border-border pt-3">
            <dt className="text-sm font-semibold">{row.title}</dt><dd className="mt-1 text-sm text-muted-foreground">{row.text}</dd>
          </div>)}
        </dl>
      </section>
      <aside className="border-t border-border pt-3 text-sm text-muted-foreground">
        <p>{text.terms}</p><Link href="/flashcards" className={action}>{text.cards} <ArrowRight size={14} aria-hidden="true" /></Link>
      </aside>
    </main>
  </div>;
}
