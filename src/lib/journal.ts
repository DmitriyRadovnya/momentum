import type { JournalEntry } from "../store/journal";

export const MOODS: JournalEntry["mood"][] = ["great", "ok", "bad"];

export const MOOD_EMOJI: Record<JournalEntry["mood"], string> = {
  great: "😄",
  ok: "🙂",
  bad: "😞",
};

export const MOOD_LABEL: Record<JournalEntry["mood"], string> = {
  great: "Отлично",
  ok: "Норм",
  bad: "Плохо",
};

export const MOOD_TEXT_CLASS: Record<JournalEntry["mood"], string> = {
  great: "text-success",
  ok: "text-primary",
  bad: "text-danger",
};

export const MOOD_ACTIVE_CLASS: Record<JournalEntry["mood"], string> = {
  great: "border-success bg-success/10 text-success",
  ok: "border-primary bg-primary/10 text-primary",
  bad: "border-danger bg-danger/10 text-danger",
};

export const KIND_LABEL: Record<JournalEntry["kind"], string> = {
  win: "Достижение",
  task: "Задача",
  note: "Заметка",
};
