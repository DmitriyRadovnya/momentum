import { Check } from "lucide-react";

type HabitCheckinButtonProps = {
  color: string;
  done: boolean;
  onToggle: () => void;
  label: string;
  disabled?: boolean;
  variant?: "list" | "grid";
};

export function HabitCheckinButton({
  color,
  done,
  onToggle,
  label,
  disabled = false,
  variant = "list",
}: HabitCheckinButtonProps) {
  const grid = variant === "grid";
  return (
    <button
      type="button"
      role={grid ? undefined : "checkbox"}
      aria-checked={grid ? undefined : done}
      aria-pressed={grid ? done : undefined}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
        grid ? "mx-auto" : ""
      } ${done ? "text-white" : ""} ${
        disabled
          ? "cursor-not-allowed opacity-30"
          : done
            ? ""
            : grid
              ? "opacity-60 hover:opacity-100"
              : "opacity-50 hover:opacity-100"
      }`}
      style={
        done
          ? { backgroundColor: color, borderColor: color }
          : { borderColor: grid ? "var(--line)" : color }
      }
    >
      {done && <Check size={grid ? 12 : 14} strokeWidth={3} />}
    </button>
  );
}
