import type { ReactNode } from "react";
import { Card } from "./Card";

type ChartCardProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ChartCard({
  title,
  subtitle,
  action,
  children,
  className = "",
}: ChartCardProps) {
  return (
    <Card title={title} subtitle={subtitle} action={action} className={className}>
      <div className="h-[260px] w-full">{children}</div>
    </Card>
  );
}
