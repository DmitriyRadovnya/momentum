import { Outlet } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../lib/theme";
import { Card } from "../ui/Card";
import { Logo } from "./Logo";

export function AuthLayout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg p-4 text-ink">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Переключить тему"
            className="flex h-9 w-9 items-center justify-center rounded-btn text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <Card>
          <Outlet />
        </Card>
      </div>
    </div>
  );
}
