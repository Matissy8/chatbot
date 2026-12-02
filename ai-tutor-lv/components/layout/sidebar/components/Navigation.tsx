"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import { navGroups, VIEW_MODE_KEY } from "../config";
import type { ViewMode } from "../types";
import { SidebarChatHistory } from "./ChatHistory";
import { NavItem } from "./NavItem";

function isPathActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNavigation({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const [storedViewMode, setStoredViewMode] = useState<ViewMode | null>(null);
  const [progressMenuState, setProgressMenuState] = useState<{
    pathname: string;
    open: boolean;
  } | null>(null);

  const viewMode: ViewMode =
    storedViewMode ??
    (session?.userType === "teacher" ? "teacher" : "student");
  const visibleGroups = navGroups.filter(
    (group) => !group.audience || group.audience === viewMode,
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const savedMode = window.localStorage.getItem(VIEW_MODE_KEY);
      if (savedMode === "student" || savedMode === "teacher") {
        setStoredViewMode(savedMode);
      }
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const progressEntry = navGroups.find(
    (group) => group.label === "Progresa ceļš",
  )?.items[0];
  const isProgressActive =
    progressEntry && "subItems" in progressEntry
      ? progressEntry.subItems.some((item) =>
          isPathActive(pathname, item.href),
        )
      : false;
  const isProgressOpen =
    progressMenuState?.pathname === pathname
      ? progressMenuState.open
      : isProgressActive;

  function selectViewMode(next: ViewMode) {
    setStoredViewMode(next);
    window.localStorage.setItem(VIEW_MODE_KEY, next);
    router.push(next === "teacher" ? "/teacher-tools" : "/learning-path");
  }

  return (
    <nav
      aria-label={tr("Galvenā navigācija")}
      className={cn(
        "flex-1 space-y-3 overflow-y-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        collapsed && "md:hidden",
      )}
    >
      <div
        className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
        role="group"
        aria-label={tr("Skats")}
      >
        {(["student", "teacher"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={viewMode === mode}
            onClick={() => selectViewMode(mode)}
            className={cn(
              "rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              viewMode === mode
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tr(mode === "student" ? "Skolēnam / Interesentam" : "Skolotājam")}
          </button>
        ))}
      </div>

      <SidebarChatHistory />

      {visibleGroups.map((group, groupIndex) => {
        const groupItems = (
          groupIndex === 0
            ? group.items.filter(
                (item) => !("href" in item) || item.href !== "/chat",
              )
            : group.items
        ).filter(
          // Saved notes belong to an account, so guests do not see the entry.
          (item) => !(session?.isGuest && "href" in item && item.href === "/notes"),
        );

        return (
          <div key={group.label} className="space-y-1">
            {!groupItems.some((item) => "subItems" in item) && (
              <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {tr(group.label)}
              </p>
            )}

            {groupItems.map((item) => {
              if ("subItems" in item) {
                const hasActiveChild = item.subItems.some((subItem) =>
                  isPathActive(pathname, subItem.href),
                );

                return (
                  <div key={item.label} className="space-y-1">
                    <button
                      type="button"
                      aria-expanded={isProgressOpen}
                      aria-controls="progress-navigation"
                      onClick={() =>
                        setProgressMenuState({
                          pathname,
                          open: !isProgressOpen,
                        })
                      }
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        hasActiveChild
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <item.icon
                          className="h-4 w-4 shrink-0 stroke-[1.75]"
                          aria-hidden="true"
                        />
                        {tr(item.label)}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          isProgressOpen && "rotate-180",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id="progress-navigation"
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
                        isProgressOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "pointer-events-none grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="min-h-0 overflow-hidden border-l border-border pl-2">
                        <div className="space-y-1 py-1">
                          {item.subItems.map((subItem) => (
                            <NavItem
                              key={subItem.href}
                              {...subItem}
                              label={tr(subItem.label)}
                              active={isPathActive(pathname, subItem.href)}
                              nested
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <NavItem
                  key={item.href}
                  {...item}
                  label={tr(item.label)}
                  active={isPathActive(pathname, item.href)}
                />
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
