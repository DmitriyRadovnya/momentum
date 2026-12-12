import { configureStore } from "@reduxjs/toolkit";
import { financeReducer } from "./finance";
import { habitsReducer } from "./habits";
import { journalReducer } from "./journal";
import { loadPersistedState, saveState } from "./persistence";

const persisted = loadPersistedState();

export const store = configureStore({
  reducer: {
    finance: financeReducer,
    habits: habitsReducer,
    journal: journalReducer,
  },
  preloadedState: persisted
    ? {
        finance: { transactions: persisted.transactions },
        habits: { habits: persisted.habits },
        journal: { entries: persisted.entries },
      }
    : undefined,
});

store.subscribe(() => saveState(store.getState()));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
