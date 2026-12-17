import { supabase } from "./supabase";
import type { Transaction } from "../store/finance";
import type { Habit } from "../store/habits";
import type { JournalEntry } from "../store/journal";

type TransactionRow = {
  id: string;
  user_id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string;
  note: string | null;
  created_at: string;
};

type HabitRow = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  target_per_week: number;
  reminder: string | null;
  checkins: string[];
  created_at: string;
};

type JournalEntryRow = {
  id: string;
  user_id: string;
  title: string;
  kind: "win" | "task" | "note";
  text: string;
  result: string | null;
  mood: "great" | "ok" | "bad";
  tags: string[];
  date: string;
  created_at: string;
};

function toTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    type: row.type,
    amount: Number(row.amount),
    category: row.category,
    date: row.date,
    note: row.note ?? undefined,
  };
}

function toHabit(row: HabitRow): Habit {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    targetPerWeek: row.target_per_week,
    checkins: row.checkins,
    // Postgres time приходит как 'HH:mm:ss' — модели нужен 'HH:mm'
    reminder: row.reminder ? row.reminder.slice(0, 5) : undefined,
  };
}

function toJournalEntry(row: JournalEntryRow): JournalEntry {
  return {
    id: row.id,
    title: row.title,
    kind: row.kind,
    text: row.text,
    result: row.result ?? undefined,
    mood: row.mood,
    tags: row.tags,
    date: row.date,
  };
}

export async function fetchTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as TransactionRow[]).map(toTransaction);
}

export async function insertTransaction(
  userId: string,
  t: Transaction
): Promise<void> {
  const { error } = await supabase.from("transactions").insert({
    id: t.id,
    user_id: userId,
    type: t.type,
    amount: t.amount,
    category: t.category,
    date: t.date,
    note: t.note ?? null,
  });
  if (error) throw error;
}

export async function updateTransaction(t: Transaction): Promise<void> {
  const { error } = await supabase
    .from("transactions")
    .update({
      type: t.type,
      amount: t.amount,
      category: t.category,
      date: t.date,
      note: t.note ?? null,
    })
    .eq("id", t.id);
  if (error) throw error;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchHabits(): Promise<Habit[]> {
  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as HabitRow[]).map(toHabit);
}

export async function insertHabit(userId: string, h: Habit): Promise<void> {
  const { error } = await supabase.from("habits").insert({
    id: h.id,
    user_id: userId,
    name: h.name,
    color: h.color,
    target_per_week: h.targetPerWeek,
    reminder: h.reminder ?? null,
    checkins: h.checkins,
  });
  if (error) throw error;
}

export async function updateHabit(h: Habit): Promise<void> {
  const { error } = await supabase
    .from("habits")
    .update({
      name: h.name,
      color: h.color,
      target_per_week: h.targetPerWeek,
      reminder: h.reminder ?? null,
      checkins: h.checkins,
    })
    .eq("id", h.id);
  if (error) throw error;
}

export async function deleteHabit(id: string): Promise<void> {
  const { error } = await supabase.from("habits").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchJournalEntries(): Promise<JournalEntry[]> {
  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as JournalEntryRow[]).map(toJournalEntry);
}

export async function insertJournalEntry(
  userId: string,
  e: JournalEntry
): Promise<void> {
  const { error } = await supabase.from("journal_entries").insert({
    id: e.id,
    user_id: userId,
    title: e.title,
    kind: e.kind,
    text: e.text,
    result: e.result ?? null,
    mood: e.mood,
    tags: e.tags,
    date: e.date,
  });
  if (error) throw error;
}

export async function updateJournalEntry(e: JournalEntry): Promise<void> {
  const { error } = await supabase
    .from("journal_entries")
    .update({
      title: e.title,
      kind: e.kind,
      text: e.text,
      result: e.result ?? null,
      mood: e.mood,
      tags: e.tags,
      date: e.date,
    })
    .eq("id", e.id);
  if (error) throw error;
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const { error } = await supabase.from("journal_entries").delete().eq("id", id);
  if (error) throw error;
}
