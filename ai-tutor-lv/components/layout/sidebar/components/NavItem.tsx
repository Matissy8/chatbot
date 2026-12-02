import Link from "next/link";
import { cn } from "@/lib/utils";
import type { NavLinkEntry } from "../types";

export interface NavItemProps extends NavLinkEntry {
  active: boolean;
  nested?: boolean;
  title?: string;
  className?: string;
}

export function NavItem({
  href,
  icon: Icon,
  label,
  active,
  nested = false,
  title,
  className,
}: NavItemProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      title={title ?? label}
      className={cn(
        "flex items-center gap-2.5 rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        nested ? "ml-1 px-2.5 py-1.5 text-xs" : "px-3 py-2",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <Icon className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
