import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Cookie,
  Music,
  Server,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privātuma politika un AI lietošanas noteikumi | Maestro",
  description:
    "Informācija par personas datu apstrādi, nepilngadīgo aizsardzību, sīkdatnēm un mākslīgā intelekta caurspīdīgumu.",
};

const sections = [
  {
    title: "Datu pārzinis un platformas mērķis",
    icon: ShieldCheck,
    paragraphs: [
      "Maestro ir datu pārzinis attiecībā uz šajā platformā apstrādātajiem lietotāju personas datiem. Maestro izglītojošā platforma palīdz skolēniem un mūzikas skolu audzēkņiem apgūt mūzikas teoriju, ritmu, solfedžo un citus mācību priekšmetus.",
      "Apstrādes mērķi ir lietotāja identifikācija un autentificēšana, mācību progresa, XP punktu, sasniegumu un prakses stundu saglabāšana, sarunu vēstures nodrošināšana ar Maestro mākslīgā intelekta palīgiem, kļūdu ziņojumu izskatīšana, kā arī drošas un vecuma līmenim piemērotas mācību pieredzes sniegšana.",
    ],
  },
  {
    title: "Kādas personas datu kategorijas tiek apstrādātas",
    icon: Users,
    paragraphs: [
      "Varam apstrādāt konta identifikatoru, e-pasta adresi, parādāmo vārdu, valodas izvēli, lomu, klasi vai kursu, profila iestatījumus, mācību aktivitātes, XP, rezultātus, sarunas ar AI un brīvprātīgi nosūtītus kļūdu ziņojumus.",
      "Paroli platformas serveri nesaglabā atklātā veidā — tā tiek pārvaldīta ar Supabase autentifikācijas pakalpojumu. Vecuma apstiprinājuma un piekrišanas ieraksti tiek glabāti tikai nepieciešamajā apjomā.",
    ],
  },
  {
    title: "Datu glabāšana un apstrādātāji",
    icon: Server,
    paragraphs:
      "Personas dati tiek saglabāti ES reģionā izvietota Supabase infrastruktūrā. Trešās puses apstrādātāji, kas var saņemt ierobežotus datos, ir Supabase autentifikācijai un datubāzes funkcijām, kā arī Google Gemini API mākslīgā intelekta atbilžu ģenerēšanai.",
  },
  {
    title: "Atbilžu nolasīšana balsī",
    icon: Music,
    paragraphs: [
      "Ierīces balss tiek izmantota pēc noklusējuma. Ja izvēlies Everitas vai Nila Azure balsi un nospied nolasīšanas pogu, Maestro nosūta Microsoft Azure Speech tikai nolasāmo tekstu: atlasīto fragmentu vai, ja nekas nav atlasīts, šo atbildi. Maestro kopā ar tekstu nesūta tavu konta identifikatoru vai e-pasta adresi.",
      "Maestro datubāzē uzskaita nolasīto rakstzīmju skaitu katram kontam, lai piemērotu dienas limitu. Ja nevēlies nosūtīt tekstu Microsoft, izmanto ierīces balsi.",
    ],
  },
  {
    title: "Maestro un Maestro Junior kā mākslīgā intelekta rīki",
    icon: Bot,
    paragraphs: [
      "Maestro un Maestro Junior ir mākslīgā intelekta asistenti, nevis cilvēku pedagogi. To atbildes var būt kļūdainas, nepilnīgas vai nederīgas konkrētai situācijai.",
      "Platformas AI ieteikumi nav oficiāli skolas vērtējumi, atzīmes, eksāmenu lēmumi vai profesionāla pedagoģiska diagnoze. Jebkurš nozīmīgs mācību lēmums jāpārskata ar skolotāju vai citu kompetentu personu.",
      "Pēc šīs politikas redakcijas 1.0 ieviešanas Google Gemini API netiek izmantots lietotāju sarunu datu izmantošanai mākslīgā intelekta modeļu apmācībai.",
    ],
  },
  {
    title: "Nepilngadīgo aizsardzība",
    icon: ShieldCheck,
    paragraphs: [
      "Maestro audzēkņi var būt vecumā no 7 līdz 19 gadiem. Lietotājiem līdz 13 gadu vecumam platformā var piedalīties tikai ar vecāku vai aizbildņu apstiprinātu piekrišanu saskaņā ar GDPR 8. pantu.",
      "Piekrišanas lodziņa apstiprināšana neizslēdz vecāku, skolotāju vai platformas pienākumu nodrošināt drošu un aizsargājošu pieredzi. Datus vācam minimāli nepieciešamā apjomā un neizmantojam bērna profilēšanai reklamēšanas vajadzībām.",
    ],
  },
  {
    title: "Sīkdatnes un sesijas",
    icon: Cookie,
    paragraphs: [
      "Maestro izmanto tikai tehniski nepieciešamās autentifikācijas sesijas sīkdatnes, kas nepieciešamas lietotāja pieslēgšanai, drošai sesijas uzturēšanai un tādas darbības kā pieslēgšanās, izrakstīšanās un konta dzēšanas veikšanai.",
      "Mēs neuzstādām reklāmas, uzvedības izsekošanas vai nepiemērotas analītikas sīkdatnes. Platforma iziet bez analizējamu trešo pušu izsekošanas sīkdatņu piekrišanas izvēlnes.",
    ],
  },
  {
    title: "Datu saglabāšanas termiņi",
    icon: Server,
    paragraphs: [
      "Konta un mācību dati tiek glabāti, kamēr lietotāja konts ir aktīvs vai tas ir nepieciešams platformas pamatfunkciju nodrošināšanai. Pēc konta dzēšanas pieprasījuma personas dati tiek dzēsti, ciktāl tas nav pretrunā ar obligātiem likumīgiem uzglabāšanas pienākumiem.",
      "Kļūdu ziņojumi var tikt saglabāti tikai tik ilgi, cik nepieciešams drošuma, diagnostikas un pakalpojuma kvalitātes uzlabošanai.",
    ],
  },
  {
    title: "Jūsu tiesības",
    icon: ShieldCheck,
    paragraphs: [
      "GDPR ietvaros jums ir tiesības piekļūt saviem datiem, tos izlabot, dzēst, ierobežot apstrādi, iebilst pret apstrādi un saņemt savus datus pārnesamā formā.",
      "Iestatījumos varat lejupielādēt eksportu JSON formātā vai neatgriezeniski dzēst kontu un ar to saistītos datus. Ja pieprasātās tiesības nevar izpildīt pašapkalpošanās veidā, sazinieties ar platformas datu aizsardzības kontaktpersonu.",
    ],
  },
  {
    title: "Kontakti",
    icon: Users,
    paragraphs: [
      "Privātuma jautājumiem un datu subjekta pieprasījumiem varat izmantot platformas oficiālos kontaktus, kas tiek publicēti Maestro projekta dokumentācijā.",
      "Ja uzskatāt, ka personas datu apstrāde pārkāpj Jūsu tiesības, tiesības iesniegt sūdzību ir arī Latvijas Datu valsts inspekcijai.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted/60"
          >
            <ArrowLeft className="h-4 w-4" />
            Atpakaļ uz Maestro
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Music className="h-4 w-4 text-primary" />
            <span>Versija 1.0 • Atjaunināts: 2026. gada novembris</span>
          </div>
        </div>

        <header className="space-y-3">
          <p className="text-sm font-medium text-primary">ES GDPR / VDAR un EU AI Act atbilstība</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Privātuma politika un mākslīgā intelekta lietošanas noteikumi
          </h1>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">
            Šajā lapā izskaidroti personas datu apstrādes principi Maestro mūzikas izglītības platformā,
            mākslīgā intelekta caurspīdīgums un tiesības personas datu subjektiem Latvijā.
          </p>
        </header>

        <div className="space-y-4">
          {sections.map(({ title, icon: Icon, paragraphs }) => (
            <section key={title} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
                <Icon className="h-5 w-5 text-primary" />
                {title}
              </h2>
              <div className="space-y-3 text-sm leading-7 text-muted-foreground sm:text-base">
                {Array.isArray(paragraphs) ? paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                )) : <p>{paragraphs}</p>}
              </div>
            </section>
          ))}
        </div>

        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
            <Bot className="h-5 w-5 text-primary" />
            Piezīme par personas datus un AI
          </h2>
          <p className="text-sm leading-7 text-muted-foreground">
            Neievadi sarunās ar Maestro sensitīvus personas datus, veselības informāciju, paroles vai citus
            slepenus datus. Neatkarīgi no AI atbildes pārbaudi svarīgākus mācību secinājumus ar vecāku,
            skolotāju vai kompetentu speciālistu.
          </p>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
          <span>© 2026 Maestro</span>
          <Link href="/settings" className="inline-flex min-h-[44px] items-center gap-2 font-medium text-foreground hover:text-primary">
            <Trash2 className="h-4 w-4" />
            Datu iestatījumi
          </Link>
        </footer>
      </div>
    </main>
  );
}
