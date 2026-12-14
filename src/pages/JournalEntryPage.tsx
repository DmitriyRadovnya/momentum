import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Pencil, Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { TagList } from "../components/journal/EntryCard";
import { JournalEntryModal } from "../components/journal/JournalEntryModal";
import { Card } from "../components/ui/Card";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import {
  KIND_LABEL,
  MOOD_EMOJI,
  MOOD_LABEL,
  MOOD_TEXT_CLASS,
} from "../lib/journal";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { removeJournalEntry, selectEntryById } from "../store/journal";

export function JournalEntryPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const entry = useAppSelector((s) => selectEntryById(s, id));
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!entry) {
    return (
      <Card>
        <EmptyState
          icon={BookOpen}
          title="Запись не найдена"
          text="Такой записи нет в дневнике — вернитесь к ленте"
          action={
            <Link
              to="/journal"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-btn border border-line bg-surface px-4 text-sm font-medium transition-colors hover:bg-bg"
            >
              <ArrowLeft size={16} />
              К дневнику
            </Link>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        to="/journal"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={16} />
        К дневнику
      </Link>
      <Card
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Редактировать запись"
              onClick={() => setEditOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              aria-label="Удалить запись"
              onClick={() => setDeleteOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-danger"
            >
              <Trash2 size={16} />
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">
            <span>
              {format(parseISO(entry.date), "d MMMM yyyy", { locale: ru })}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${MOOD_TEXT_CLASS[entry.mood]}`}
            >
              <span aria-hidden>{MOOD_EMOJI[entry.mood]}</span>
              {MOOD_LABEL[entry.mood]}
            </span>
            <span className="rounded-full bg-bg px-2 py-0.5 text-xs font-medium text-muted">
              {KIND_LABEL[entry.kind]}
            </span>
          </div>
          <h1 className="text-2xl font-bold lg:text-[28px]">{entry.title}</h1>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
            {entry.text}
          </p>
          {entry.result && (
            <p className="rounded-btn bg-success/10 px-3 py-2 text-sm font-medium text-success">
              Результат: {entry.result}
            </p>
          )}
          <TagList tags={entry.tags} />
        </div>
      </Card>

      {editOpen && (
        <JournalEntryModal entry={entry} onClose={() => setEditOpen(false)} />
      )}
      {deleteOpen && (
        <ConfirmDialog
          title="Удалить запись?"
          description={`Запись «${entry.title}» будет удалена безвозвратно.`}
          onConfirm={() => {
            dispatch(removeJournalEntry(entry.id));
            navigate("/journal");
          }}
          onClose={() => setDeleteOpen(false)}
        />
      )}
    </div>
  );
}
