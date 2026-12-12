import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { seedEntries } from "./seed";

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
  entries: seedEntries(),
};

const journalSlice = createSlice({
  name: "journal",
  initialState,
  reducers: {
    addJournalEntry(state, action: PayloadAction<JournalEntry>) {
      state.entries.unshift(action.payload);
    },
  },
});

export const { addJournalEntry } = journalSlice.actions;
export const journalReducer = journalSlice.reducer;
