"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { signoutSession } from "@/app/(auth)/actions";
import { useAppSession } from "@/components/providers/app-provider";
import { calculateLevel } from "@/lib/gamification";
import { translate, type Language } from "@/lib/i18n";
import { applyTheme, getServerTheme, getStoredTheme, setStoredTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";
import { SidebarFooter } from "@/components/layout/SidebarFooter";
import { cn } from "@/lib/utils";
import { SidebarHeader } from "./sidebar/components/Header";
import { SidebarNavigation } from "./sidebar/components/Navigation";
import { COLLAPSED_KEY } from "./sidebar/config";

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { session, language, changeLanguage } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const isGuest = Boolean(session?.isGuest);
  const [collapsed, setCollapsed] = useState(false);
  const [languageError, setLanguageError] = useState("");
  const theme = useSyncExternalStore(
    subscribeTheme,
    getStoredTheme,
    getServerTheme,
  );
  const xp = session?.xp ?? 0;
  const level = calculateLevel(xp);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setCollapsed(window.localStorage.getItem(COLLAPSED_KEY) === "1");
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
      return next;
    });
  }, []);

  function cycleTheme() {
    const modes: ThemeMode[] = ["light", "dark", "contrast"];
    const next = modes[(modes.indexOf(theme) + 1) % modes.length];
    setStoredTheme(next);
  }

  async function selectLanguage(next: Language) {
    setLanguageError("");
    try {
      await changeLanguage(next);
    } catch (error) {
      console.error("Unable to save language preference:", error);
      setLanguageError("Neizdevās saglabāt valodas izvēli.");
    }
  }

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden print:hidden"
        />
      )}

      <aside
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) onClose();
        }}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] select-none flex-col justify-between border-r border-border bg-sidebar-background transition-[transform,visibility,width] duration-300 ease-in-out md:static md:z-auto md:h-full md:max-w-none md:shrink-0 md:translate-x-0 md:duration-200 print:hidden!",
          open ? "translate-x-0" : "-translate-x-full max-md:invisible",
          collapsed ? "md:w-14" : "md:w-[240px]",
        )}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <SidebarHeader
            collapsed={collapsed}
            tr={tr}
            onToggleCollapsed={toggleCollapsed}
            onClose={onClose}
          />
          <SidebarNavigation collapsed={collapsed} />
        </div>

        {!collapsed && (
          <SidebarFooter
            level={level.level}
            xp={xp}
            currentLevelXp={level.currentLevelXp}
            nextLevelXp={level.nextLevelXp}
            theme={theme}
            onToggleTheme={cycleTheme}
            language={language}
            onChangeLanguage={(next) => void selectLanguage(next)}
            userName={isGuest ? tr("Viesis") : session?.displayName ?? tr("Māceklis")}
            userEmail={session?.email ?? null}
            onSignOut={() => void signoutSession().then(() => window.location.assign("/login"))}
            isGuest={isGuest}
            languageError={languageError}
          />
        )}
      </aside>
    </>
  );
}
