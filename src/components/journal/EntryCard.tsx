import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { Card } from "../ui/Card";
import { MOOD_EMOJI } from "../../lib/journal";
import type { JournalEntry } from "../../store/journal";

function EntryMeta({ entry }: { entry: JournalEntry }) {
  return (
    <div className="flex items-center justify-between text-xs text-muted">
      <span>{format(parseISO(entry.date), "d MMM", { locale: ru })}</span>
      <span aria-hidden>{MOOD_EMOJI[entry.mood]}</span>
    </div>
  );
}

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
        >
          #{tag}
        </span>
      ))}
    </div>
  );
}

type EntryCardProps = {
  entry: JournalEntry;
  compact?: boolean;
};

export function EntryCard({ entry, compact = false }: EntryCardProps) {
  if (compact) {
    return (
      <article className="space-y-1.5">
        <EntryMeta entry={entry} />
        <h3 className="text-sm font-semibold">{entry.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{entry.text}</p>
        <TagList tags={entry.tags} />
      </article>
    );
  }

  return (
    <Card className="flex flex-col gap-2">
      <EntryMeta entry={entry} />
      <h3 className="text-base font-bold">{entry.title}</h3>
      <p className="line-clamp-3 text-sm text-muted">{entry.text}</p>
      <Link
        to={`/journal/${entry.id}`}
        className="self-start text-sm font-medium text-primary hover:underline"
      >
        Читать далее
      </Link>
      {entry.result && (
        <p className="rounded-btn bg-success/10 px-3 py-2 text-sm font-medium text-success">
          Результат: {entry.result}
        </p>
      )}
      <TagList tags={entry.tags} />
    </Card>
  );
}
