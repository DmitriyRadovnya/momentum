import type { ReactNode } from "react";
import { format } from "date-fns";
import { streakOf } from "../../lib/streak";
import type { Habit } from "../../store/habits";
import { HabitCheckinButton } from "./HabitCheckinButton";

const DAY_FORMAT = "yyyy-MM-dd";

type HabitTodayItemProps = {
  habit: Habit;
  today: Date;
  onToggle: () => void;
  weekCount?: number;
  trailing?: ReactNode;
};

export function HabitTodayItem({
  habit,
  today,
  onToggle,
  weekCount,
  trailing,
}: HabitTodayItemProps) {
  const todayKey = format(today, DAY_FORMAT);
  const done = habit.checkins.includes(todayKey);
  const streak = streakOf(habit.checkins, today);

  return (
    <li className="relative flex items-center gap-3 py-2.5">
      <HabitCheckinButton
        color={habit.color}
        done={done}
        onToggle={onToggle}
        label={habit.name}
      />
      <span
        className={`min-w-0 flex-1 truncate text-sm font-medium ${
          done ? "text-muted" : ""
        }`}
      >
        {habit.name}
      </span>
      {weekCount !== undefined && (
        <span className="whitespace-nowrap text-xs text-muted">
          {weekCount}/{habit.targetPerWeek}
        </span>
      )}
      {streak > 0 && (
        <span className="whitespace-nowrap rounded-full bg-warning/10 px-2 py-0.5 text-xs font-semibold text-warning">
          🔥 {streak}
        </span>
      )}
      {trailing}
    </li>
  );
}
