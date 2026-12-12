import type { RootState } from "./index";
import type { Transaction } from "./finance/financeSlice";
import type { Habit } from "./habits/habitsSlice";
import type { JournalEntry } from "./journal/journalSlice";

const STORAGE_KEY = "momentum-data-v1";

type PersistedData = {
  transactions: Transaction[];
  habits: Habit[];
  entries: JournalEntry[];
};

export function loadPersistedState(): PersistedData | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedData;
      if (
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.habits) &&
        Array.isArray(parsed.entries)
      ) {
        return parsed;
      }
    }
  } catch {
    // повреждённое хранилище — пересоздаём сид
  }
  return undefined;
}

export function saveState(state: RootState) {
  const data: PersistedData = {
    transactions: state.finance.transactions,
    habits: state.habits.habits,
    entries: state.journal.entries,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
