"use client";

import React from "react";
import { translate } from "@/lib/i18n";
import { Sun, Moon, LogOut } from "lucide-react";

export type AppLanguage = "lv" | "en" | "ru";

export interface SidebarFooterProps {
  level: number;
  xp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  theme: "light" | "dark" | "contrast";
  onToggleTheme: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  userName?: string | null;
  userEmail?: string | null;
  onSignOut?: () => void;
  isGuest?: boolean;
  languageError?: string;
}

export function SidebarFooter({
  level,
  xp,
  currentLevelXp,
  nextLevelXp,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  userName,
  userEmail,
  onSignOut,
  isGuest,
  languageError,
}: SidebarFooterProps) {
  const tr = (text: string) => translate(language,text);
  const safeNext = Math.max(nextLevelXp, 1);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((currentLevelXp / safeNext) * 100)),
  );

  return (
    <div className="shrink-0 space-y-2 border-t border-border bg-card px-3 py-2.5">
      <div className="space-y-1 rounded-xl border border-border bg-background/80 px-2.5 py-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground">{tr("{level}. līmenis").replace("{level}",String(level))}</span>
          <span className="font-medium text-muted-foreground">{xp} XP</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="text-[11px] text-muted-foreground">
          {currentLevelXp} / {nextLevelXp} {tr("līdz nākamajam līmenim")}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-0.5 text-xs">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex min-h-[36px] min-w-0 items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-medium text-foreground transition hover:bg-muted"
          title={tr("Pārslēgt tēmu")}
        >
          {theme === "dark" ? (
            <>
              <Moon className="h-3.5 w-3.5 text-primary" />
              <span>{tr("Tumša")}</span>
            </>
          ) : theme === "contrast" ? (
            <>
              <Sun className="h-3.5 w-3.5 text-foreground" />
              <span>{tr("Kontrasts")}</span>
            </>
          ) : (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              <span>{tr("Gaiša")}</span>
            </>
          )}
        </button>

        <div role="group" aria-label={tr("Valodas izvēle")} className="flex shrink-0 items-center rounded-lg border border-border bg-background p-0.5">
          {(["lv", "en", "ru"] as AppLanguage[]).map((lang) => (
            <button
              key={lang}
              type="button"
              aria-label={lang === "lv" ? "Latviešu" : lang === "en" ? "English" : "Русский"}
              lang={lang}
              aria-pressed={language === lang}
              onClick={() => onChangeLanguage(lang)}
              className={`min-h-[30px] w-[30px] shrink-0 rounded-md px-1 text-[11px] font-semibold uppercase transition ${
                language === lang
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {(userName || userEmail || onSignOut) && (
        <div
          data-html2canvas-ignore="true"
          className="grid grid-cols-[minmax(0,1fr)_36px] items-center gap-2 border-t border-border pt-2"
        >
          <div className="min-w-0">
            {userName && (
              <p className="truncate text-xs font-semibold leading-4 text-foreground" title={userName} data-junior-redact>
                {userName}
              </p>
            )}
            {userEmail && (
              <p className="truncate text-[11px] leading-4 text-muted-foreground" title={userEmail} data-junior-redact>
                {userEmail}
              </p>
            )}
          </div>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label={tr(isGuest ? "Iziet no viesu režīma" : "Izrakstīties")}
              title={tr(isGuest ? "Iziet no viesu režīma" : "Izrakstīties")}
              className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
      {languageError && (
        <p className="text-xs text-destructive" role="alert">
          {tr(languageError)}
        </p>
      )}
    </div>
  );
}

export default SidebarFooter;
