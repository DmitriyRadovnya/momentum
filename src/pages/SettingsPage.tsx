import { Moon, Sun } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { useTheme } from "../lib/theme";

export function SettingsPage() {
  const { theme, setTheme } = useTheme();

  const themeOptionClass = (active: boolean) =>
    `flex h-9 items-center gap-2 rounded-[10px] px-4 text-sm font-medium transition-colors ${
      active ? "bg-primary text-white" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Настройки"
        subtitle="Тема, данные и о приложении"
      />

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