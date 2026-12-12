import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

type StatColor = "primary" | "success" | "danger" | "warning" | "violet" | "cyan";

const iconClasses: Record<StatColor, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  danger: "bg-danger/10 text-danger",
  warning: "bg-warning/10 text-warning",
  violet: "bg-habit-violet/10 text-habit-violet",
  cyan: "bg-habit-cyan/10 text-habit-cyan",
};

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: number;
  color?: StatColor;
  valueClassName?: string;
};

export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  color = "primary",
  valueClassName = "",
}: StatCardProps) {
  // Узкая карточка (2 колонки на mobile): иконка сверху, иначе значение обрезается
  return (
    <Card className="@container">
      <div className="flex flex-col gap-3 @[200px]:flex-row @[200px]:items-start">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-btn ${iconClasses[color]}`}
        >
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <p className="text-[13px] text-muted">{label}</p>
          <p
            className={`mt-0.5 truncate text-xl font-bold lg:text-2xl ${valueClassName}`}
          >
            {value}
          </p>
          {delta !== undefined && (
            <p
              className={`mt-0.5 text-xs font-semibold ${
                delta > 0
                  ? "text-success"
                  : delta < 0
                    ? "text-danger"
                    : "text-muted"
              }`}
            >
              {delta > 0 ? "+" : ""}
              {delta}%
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
