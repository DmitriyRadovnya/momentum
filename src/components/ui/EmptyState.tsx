import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon: LucideIcon;
  title?: string;
  text: string;
  action?: ReactNode;
};

export function EmptyState({
  icon: Icon,
  title = "Пока пусто",
  text,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-card bg-primary/10 text-primary">
        <Icon size={24} />
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted">{text}</p>
      </div>
      {action}
    </div>
  );
}