import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type JournalEntry = {
  id: string;
  title: string;
  kind: "win" | "task" | "note";
  text: string;
  result?: string;
  mood: "great" | "ok" | "bad";
  tags: string[];
  date: string;
};

type JournalState = {
  entries: JournalEntry[];
};

const initialState: JournalState = {
  entries: [],
};

const journalSlice = createSlice({
  name: "journal",
  initialState,
  reducers: {
    hydrateJournalEntries(state, action: PayloadAction<JournalEntry[]>) {
      state.entries = action.payload;
    },
    addJournalEntry(state, action: PayloadAction<JournalEntry>) {
      state.entries.unshift(action.payload);
    },
    updateJournalEntry(state, action: PayloadAction<JournalEntry>) {
      const index = state.entries.findIndex((e) => e.id === action.payload.id);
      if (index >= 0) state.entries[index] = action.payload;
    },
    removeJournalEntry(state, action: PayloadAction<string>) {
      state.entries = state.entries.filter((e) => e.id !== action.payload);
    },
  },
});

export const {
  hydrateJournalEntries,
  addJournalEntry,
  updateJournalEntry,
  removeJournalEntry,
} = journalSlice.actions;
export const journalReducer = journalSlice.reducer;
