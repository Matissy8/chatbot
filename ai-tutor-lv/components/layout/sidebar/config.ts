import {
  BookOpen,
  Bookmark,
  Crown,
  GraduationCap,
  Headphones,
  House,
  CircleHelp,
  Layers,
  Laptop,
  Map,
  MessageSquare,
  Settings,
  Target,
  TrendingUp,
  Trophy,
  UserRound,
  Zap,
} from "lucide-react";
import type { NavEntry, ViewMode } from "./types";

export const VIEW_MODE_KEY = "maestro-view-mode";
export const COLLAPSED_KEY = "maestro-sidebar-collapsed";

export const navGroups: {
  label: string;
  audience?: ViewMode;
  items: NavEntry[];
}[] = [
  {
    label: "Mācības",
    audience: "student",
    items: [
      { href: "/chat", label: "Saruna", icon: MessageSquare },
      { href: "/practice", label: "Uzdevumu ģenerators", icon: Target },
      { href: "/notes", label: "Saglabātās piezīmes", icon: Bookmark },
    ],
  },
  {
    label: "Mūzikas treniņi",
    audience: "student",
    items: [
      { href: "/quiz", label: "Zibens-viktorīna", icon: Zap },
      { href: "/audio-quiz", label: "Klausīšanās viktorīna", icon: Headphones },
      { href: "/flashcards", label: "Mūzikas kartītes", icon: Layers },
    ],
  },
  {
    label: "Progresa ceļš",
    audience: "student",
    items: [
      {
        label: "Progresa ceļš",
        icon: TrendingUp,
        subItems: [
          { href: "/learning-path", label: "Tavs mācību ceļš", icon: Map },
          { href: "/progress", label: "Priekšmetu analīze", icon: TrendingUp },
          { href: "/achievements", label: "Sasniegumi", icon: BookOpen },
          { href: "/leaderboard", label: "Līderu saraksts", icon: Trophy },
        ],
      },
    ],
  },
  {
    label: "Skolotājam",
    audience: "teacher",
    items: [
      { href: "/teacher-tools", label: "Skolotāja režīms", icon: GraduationCap },
      { href: "/assistant-screen", label: "Metodisko materiālu bāze", icon: Laptop },
    ],
  },
  {
    label: "Rīki un konts",
    items: [
      { href: "/sakumlapa", label: "Sākumlapa", icon: House },
      { href: "/help", label: "Pamācība", icon: CircleHelp },
      { href: "/profile", label: "Profils", icon: UserRound },
      { href: "/pricing", label: "Plāni", icon: Crown },
      { href: "/settings", label: "Iestatījumi", icon: Settings },
    ],
  },
];
