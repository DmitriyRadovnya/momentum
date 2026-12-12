import {
  Banknote,
  Bus,
  Clapperboard,
  Coffee,
  HeartPulse,
  Home,
  Repeat,
  Shapes,
  ShoppingBasket,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Category = {
  name: string;
  icon: LucideIcon;
  color: string;
};

// Hex из палитры (docs/design-system.md): @theme inline не отдаёт --color-* в рантайм,
// поэтому цвета храним константами — они работают и в бейджах, и в Recharts.
export const CATEGORIES: Category[] = [
  { name: "Продукты", icon: ShoppingBasket, color: "#22C55E" },
  { name: "Транспорт", icon: Bus, color: "#4F7CFF" },
  { name: "Жилье", icon: Home, color: "#8B5CF6" },
  { name: "Кафе", icon: Coffee, color: "#F59E0B" },
  { name: "Подписки", icon: Repeat, color: "#06B6D4" },
  { name: "Здоровье", icon: HeartPulse, color: "#EC4899" },
  { name: "Развлечения", icon: Clapperboard, color: "#4F7CFF" },
  { name: "Зарплата", icon: Banknote, color: "#22C55E" },
  { name: "Другое", icon: Shapes, color: "#EF4444" },
];

const FALLBACK_CATEGORY = CATEGORIES[CATEGORIES.length - 1];

export function getCategory(name: string): Category {
  return (
    CATEGORIES.find((category) => category.name === name) ?? FALLBACK_CATEGORY
  );
}
