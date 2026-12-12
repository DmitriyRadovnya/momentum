import { NavLink } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { NAV_ITEMS, SETTINGS_ITEM } from "../../lib/nav";
import { useTheme } from "../../lib/theme";
import { Logo } from "./Logo";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? "bg-primary/10 text-primary"
      : "text-muted hover:bg-bg hover:text-ink"
  }`;

export function Sidebar() {
  const { theme, toggleTheme } = useTheme();
  const SettingsIcon = SETTINGS_ITEM.icon;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-line bg-surface lg:flex">
      <div className="px-5 py-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={linkClass}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-3 py-4">
        <NavLink to={SETTINGS_ITEM.to} className={linkClass}>
          <SettingsIcon size={18} />
          {SETTINGS_ITEM.label}
        </NavLink>
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-btn px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-bg hover:text-ink"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          {theme === "dark" ? "Светлая тема" : "Тёмная тема"}
        </button>

        <div className="mt-3 flex items-center gap-3 rounded-card border border-line bg-bg px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
            U
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Пользователь</p>
            <p className="text-xs text-muted">MVP 0.1</p>
          </div>
        </div>
      </div>
    </aside>
  );
}