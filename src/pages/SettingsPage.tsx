import { useState } from "react";
import { LogOut, Moon, Sun } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { useToast } from "../components/ui/Toast";
import { useTheme } from "../lib/theme";
import { supabase } from "../lib/supabase";
import { useAppSelector } from "../store/hooks";

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const user = useAppSelector((state) => state.auth.user);
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Не удалось выйти — попробуйте ещё раз");
      setSigningOut(false);
      return;
    }
    toast.success("Вы вышли из аккаунта");
    // редирект на /login произойдёт через RequireAuth после смены сессии
  };

  const themeOptionClass = (active: boolean) =>
    `flex h-9 items-center gap-2 rounded-[10px] px-4 text-sm font-medium transition-colors ${
      active ? "bg-primary text-white" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Настройки"
        subtitle="Аккаунт, тема, данные и о приложении"
      />

      <Card title="Аккаунт">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{user?.email ?? "Email не указан"}</p>
          <Button variant="secondary" onClick={signOut} disabled={signingOut}>
            <LogOut size={16} />
            {signingOut ? "Выходим…" : "Выйти"}
          </Button>
        </div>
      </Card>

      <Card title="Внешний вид" subtitle="Тема интерфейса">
        <div className="inline-flex rounded-btn border border-line p-1">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={themeOptionClass(theme === "light")}
          >
            <Sun size={16} />
            Светлая
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={themeOptionClass(theme === "dark")}
          >
            <Moon size={16} />
            Тёмная
          </button>
        </div>
      </Card>

      <Card title="Данные" subtitle="Экспорт, импорт и очистка — скоро">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled>
            Экспорт JSON
          </Button>
          <Button variant="secondary" disabled>
            Импорт
          </Button>
          <Button variant="danger" disabled>
            Очистить всё
          </Button>
        </div>
      </Card>

      <Card title="О приложении">
        <p className="text-sm text-muted">Momentum · MVP 0.1</p>
      </Card>
    </div>
  );
}