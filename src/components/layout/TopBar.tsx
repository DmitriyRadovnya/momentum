import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../lib/theme";
import { Logo } from "./Logo";

export function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const today = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
      <Logo />
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted">{today}</span>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Переключить тему"
          className="flex h-9 w-9 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <Link
          to="/settings"
          aria-label="Настройки"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary"
        >
          U
        </Link>
      </div>
    </header>
  );
}