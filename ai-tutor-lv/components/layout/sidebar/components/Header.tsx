"use client";

import Link from "next/link";
import { Menu, Music2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarHeaderProps {
  collapsed: boolean;
  tr: (text: string) => string;
  onToggleCollapsed: () => void;
  onClose: () => void;
}

export function SidebarHeader({
  collapsed,
  tr,
  onToggleCollapsed,
  onClose,
}: SidebarHeaderProps) {
  return (
    <div className={cn("flex items-center gap-2 p-4", collapsed && "md:justify-center md:px-2")}>
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-label={tr(collapsed ? "Atvērt sānu joslu" : "Aizvērt sānu joslu")}
        aria-expanded={!collapsed}
        title={tr(collapsed ? "Atvērt sānu joslu" : "Aizvērt sānu joslu")}
        className="hidden rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:block"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <Link
        href="/chat"
        className={cn(
          "flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
          collapsed && "md:hidden",
        )}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Music2 className="h-5 w-5 stroke-[1.75]" />
        </div>
        <div className="overflow-hidden">
          <h1 className="text-base font-semibold leading-none tracking-tight text-foreground">
            Maestro
          </h1>
          <p className="mt-1 truncate text-[11px] text-muted-foreground">
            {tr("Virtuālais skolotājs")}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={onClose}
        aria-label={tr("Aizvērt sānu joslu")}
        className="ml-auto rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
