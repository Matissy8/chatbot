import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";

export type ViewMode = "student" | "teacher";

export type NavLinkEntry = {
  href: string;
  label: string;
  icon: ComponentType<LucideProps>;
};

export type NavEntry =
  | NavLinkEntry
  | {
      label: string;
      icon: ComponentType<LucideProps>;
      subItems: NavLinkEntry[];
    };

