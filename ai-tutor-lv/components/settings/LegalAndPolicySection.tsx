"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  Bot,
  Users,
  Cookie,
  ExternalLink,
  Scale,
} from "lucide-react";

type LegalTab = "terms" | "policy" | "ai_and_kids" | "cookies";

interface LegalTabConfig {
  id: LegalTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LEGAL_TABS: LegalTabConfig[] = [
  { id: "terms", label: "Lietošanas noteikumi", icon: Scale },
  { id: "policy", label: "Privātuma politika", icon: ShieldCheck },
  { id: "ai_and_kids", label: "AI un 13+ noteikumi", icon: Bot },
  { id: "cookies", label: "Sīkdatnes", icon: Cookie },
];

export function LegalAndPolicySection() {
  const [activeTab, setActiveTab] = useState<LegalTab>("terms");

  return (
    <section
      aria-labelledby="settings-legal-heading"
      className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 shrink-0 text-primary" />
            <h2
              id="settings-legal-heading"
              className="text-base font-semibold text-foreground sm:text-lg"
            >
              Noteikumi, privātums un AI informācija
            </h2>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Izvēlies sadaļu, lai izlasītu noteikumus tieši šeit, vai atver pilno dokumentu
            atsevišķā lapā.
          </p>
        </div>

        <Link
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted/60"
        >
          <span>Atvērt pilno lapu</span>
          <ExternalLink className="h-4 w-4 shrink-0" />
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Noteikumu un privātuma sadaļas"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {LEGAL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition sm:text-sm ${
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className="space-y-3 rounded-xl border border-border bg-background p-4 text-xs leading-relaxed text-muted-foreground sm:p-5 sm:text-sm"
      >
        {activeTab === "terms" && (
          <>
            <h3 className="text-sm font-semibold text-foreground sm:text-base">
              Lietošanas noteikumi (Terms of Use)
            </h3>
            <p>
              Platforma <strong className="text-foreground">Maestro</strong> ir paredzēta
              pašmācībai, mūzikas teorijas, solfedžo, harmonijas un mūzikas literatūras
              treniņiem Latvijas mūzikas skolu un vidusskolu audzēkņiem, pedagogiem un
              interesentiem.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Lietotājs apņemas izmantot platformu mācību mērķiem, necenšoties traucēt
                pakalpojuma darbību vai piekļūt citu lietotāju datiem.
              </li>
              <li>
                Augšupielādējot attēlus vai jautājumus čatā, lietotājs nedrīkst pievienot citu
                cilvēku personas datus vai materiālus, uz kuriem nav tiesību izmantot tos
                mācību vajadzībām.
              </li>
              <li>
                Platformas XP punkti, līmeņi, sērijas un treniņu rezultāti kalpo motivācijai un
                pašpārbaudei un nav oficiālas skolas atzīmes.
              </li>
            </ul>
          </>
        )}

        {activeTab === "policy" && (
          <>
            <h3 className="text-sm font-semibold text-foreground sm:text-base">
              Privātuma politika (GDPR / VDAR)
            </h3>
            <p>
              Mēs apstrādājam tikai mācību platformas darbībai nepieciešamos datus: konta
              e-pastu, profila/iestatījumu izvēles, XP un sēriju statistiku, čata ziņojumus
              un brīvprātīgi iesniegtos kļūdu ziņojumus.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Dati tiek glabāti <strong className="text-foreground">Supabase</strong>{" "}
                infrastruktūrā Eiropas Savienības reģionā ar rindu līmeņa drošības (RLS)
                aizsardzību.
              </li>
              <li>
                Atbilžu un attēlu skaidrojumu ģenerēšanai tiek izmantots{" "}
                <strong className="text-foreground">Google Gemini API / Vertex AI</strong>{" "}
                (komerciālajā / Cloud konfigurācijā lietotāju uzvednes netiek izmantotas
                publisko modeļu apmācībai).
              </li>
              <li>
                Viesu režīmā platforma darbojas bez pastāvīga personas datu profilēšanas
                konta.
              </li>
            </ul>
          </>
        )}

        {activeTab === "ai_and_kids" && (
          <>
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <Users className="h-4 w-4 shrink-0 text-primary" />
              <h3 className="text-sm sm:text-base">
                EU AI Act 50. pants un nepilngadīgo aizsardzība (13+)
              </h3>
            </div>
            <p>
              Gan <strong className="text-foreground">Maestro</strong>, gan ekrāna palīgs{" "}
              <strong className="text-foreground">Maestro Junior</strong> ir mākslīgā
              intelekta rīki, nevis dzīvi skolotāji. MI atbildēs var gadīties kļūdas, tāpēc
              mācību saturu ieteicams pārbaudīt kopā ar pedagogu vai mācību literatūrā.
            </p>
            <p>
              Saskaņā ar GDPR 8. pantu un Latvijas regulējumu digitālās piekrišanas vecums ir{" "}
              <strong className="text-foreground">13 gadi</strong>. Jaunākiem audzēkņiem (no 7
              gadu vecuma) reģistrācijai un datu apstrādei nepieciešama vecāku vai
              aizbildņu piekrišana. Vecākiem vai aizbildņiem ir tiesības pieprasīt datu
              apskati, atsaukšanu vai konta dzēšanu.
            </p>
          </>
        )}

        {activeTab === "cookies" && (
          <>
            <h3 className="text-sm font-semibold text-foreground sm:text-base">
              Sīkdatņu (Cookies) un pārlūka krātuves izmantošana
            </h3>
            <p>
              Platforma izmanto tikai tehniski nepieciešamās sīkdatnes autentifikācijas
              sesijas uzturēšanai (Supabase) un saskarnes iestatījumu (piemēram, valodas un
              tēmas) saglabāšanai. Reklāmas vai starpvietņu izsekošanas sīkdatnes netiek
              izmantotas.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export default LegalAndPolicySection;
