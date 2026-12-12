import { MOOD_ACTIVE_CLASS, MOOD_EMOJI, MOOD_LABEL } from "../../lib/journal";
import type { JournalEntry } from "../../store/journal";

type MoodButtonProps = {
  mood: JournalEntry["mood"] | "all";
  selected: boolean;
  onClick: () => void;
  className?: string;
};

export function MoodButton({
  mood,
  selected,
  onClick,
  className = "",
}: MoodButtonProps) {
  const activeClass =
    mood === "all" ? "border-primary bg-primary text-white" : MOOD_ACTIVE_CLASS[mood];
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-btn border text-sm font-medium transition-colors ${
        selected ? activeClass : "border-line bg-surface text-muted hover:text-ink"
      } ${className}`}
    >
      {mood !== "all" && <span aria-hidden>{MOOD_EMOJI[mood]}</span>}
      {mood === "all" ? "Все" : MOOD_LABEL[mood]}
    </button>
  );
}
