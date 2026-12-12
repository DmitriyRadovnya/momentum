import {
  BookOpen,
  ListChecks,
  Settings,
  Sun,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { to: "/today", label: "Сегодня", icon: Sun },
  { to: "/finance", label: "Финансы", icon: Wallet },
  { to: "/habits", label: "Привычки", icon: ListChecks },
  { to: "/journal", label: "Дневник", icon: BookOpen },
];

export const SETTINGS_ITEM: NavItem = {
  to: "/settings",
  label: "Настройки",
  icon: Settings,
};