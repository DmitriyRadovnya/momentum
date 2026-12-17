import { createListenerMiddleware } from "@reduxjs/toolkit";
import type { ListenerEffectAPI } from "@reduxjs/toolkit";
import * as api from "../lib/api";
import { emitToast } from "../components/ui/toastBus";
import { setSession } from "./auth";
import { hydrateTransactions, addTransaction, removeTransaction } from "./finance";
import { hydrateHabits, addHabit, removeHabit, toggleHabitCheckin } from "./habits";
import {
  hydrateJournalEntries,
  addJournalEntry,
  updateJournalEntry,
  removeJournalEntry,
} from "./journal";
import { setSyncStatus, retrySync } from "./syncSlice";
import type { RootState, AppDispatch } from "./index";

export const syncListenerMiddleware = createListenerMiddleware();

const startSyncListening =
  syncListenerMiddleware.startListening.withTypes<RootState, AppDispatch>();

// Простая защита от гонок гидрации: результат применяется, только если во
// время загрузки не стартовала более новая гидрация и не было мутаций.
let hydrationRun = 0;
let mutationCount = 0;

async function hydrate(
  listenerApi: ListenerEffectAPI<RootState, AppDispatch>
): Promise<void> {
  const run = ++hydrationRun;
  const mutationsAtStart = mutationCount;
  listenerApi.dispatch(setSyncStatus("loading"));
  try {
    const [transactions, habits, entries] = await Promise.all([
      api.fetchTransactions(),
      api.fetchHabits(),
      api.fetchJournalEntries(),
    ]);
    // Более новая гидрация сама обновит статус — этот результат устарел
    if (run !== hydrationRun) return;
    if (mutationCount !== mutationsAtStart) {
      // Ограничение: мутации во время загрузки важнее серверного снимка —
      // не перетираем их. Данные могут быть неполными до следующей гидрации.
      listenerApi.dispatch(setSyncStatus("ready"));
      return;
    }
    listenerApi.dispatch(hydrateTransactions(transactions));
    listenerApi.dispatch(hydrateHabits(habits));
    listenerApi.dispatch(hydrateJournalEntries(entries));
    listenerApi.dispatch(setSyncStatus("ready"));
  } catch {
    if (run === hydrationRun) listenerApi.dispatch(setSyncStatus("error"));
  }
}

async function persist(
  write: () => Promise<void>,
  rollback: () => void,
  errorMessage: string
): Promise<void> {
  mutationCount++;
  try {
    await write();
  } catch {
    // Откат возвращает весь слайс к снимку до мутации; более поздние мутации
    // того же слайса при этом теряются (простая компенсация).
    rollback();
    emitToast({ variant: "error", message: errorMessage });
  }
}

startSyncListening({
  actionCreator: setSession,
  effect: async (action, listenerApi) => {
    if (action.payload) {
      await hydrate(listenerApi);
    } else {
      // Отменяем незавершённую гидрацию прошлого пользователя
      hydrationRun++;
      listenerApi.dispatch(hydrateTransactions([]));
      listenerApi.dispatch(hydrateHabits([]));
      listenerApi.dispatch(hydrateJournalEntries([]));
      listenerApi.dispatch(setSyncStatus("idle"));
    }
  },
});

startSyncListening({
  actionCreator: retrySync,
  effect: async (_action, listenerApi) => {
    if (listenerApi.getState().auth.user) await hydrate(listenerApi);
  },
});

startSyncListening({
  actionCreator: addTransaction,
  effect: async (action, listenerApi) => {
    const userId = listenerApi.getState().auth.user?.id;
    if (!userId) return;
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.insertTransaction(userId, action.payload),
      () =>
        listenerApi.dispatch(hydrateTransactions(original.finance.transactions)),
      "Не удалось сохранить транзакцию — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: removeTransaction,
  effect: async (action, listenerApi) => {
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.deleteTransaction(action.payload),
      () =>
        listenerApi.dispatch(hydrateTransactions(original.finance.transactions)),
      "Не удалось удалить транзакцию — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: addHabit,
  effect: async (action, listenerApi) => {
    const userId = listenerApi.getState().auth.user?.id;
    if (!userId) return;
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.insertHabit(userId, action.payload),
      () => listenerApi.dispatch(hydrateHabits(original.habits.habits)),
      "Не удалось сохранить привычку — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: removeHabit,
  effect: async (action, listenerApi) => {
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.deleteHabit(action.payload),
      () => listenerApi.dispatch(hydrateHabits(original.habits.habits)),
      "Не удалось удалить привычку — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: toggleHabitCheckin,
  effect: async (action, listenerApi) => {
    const habit = listenerApi
      .getState()
      .habits.habits.find((h) => h.id === action.payload.habitId);
    if (!habit) return;
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.updateHabit(habit),
      () => listenerApi.dispatch(hydrateHabits(original.habits.habits)),
      "Не удалось сохранить отметку — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: addJournalEntry,
  effect: async (action, listenerApi) => {
    const userId = listenerApi.getState().auth.user?.id;
    if (!userId) return;
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.insertJournalEntry(userId, action.payload),
      () =>
        listenerApi.dispatch(hydrateJournalEntries(original.journal.entries)),
      "Не удалось сохранить запись — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: updateJournalEntry,
  effect: async (action, listenerApi) => {
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.updateJournalEntry(action.payload),
      () =>
        listenerApi.dispatch(hydrateJournalEntries(original.journal.entries)),
      "Не удалось сохранить запись — изменение отменено"
    );
  },
});

startSyncListening({
  actionCreator: removeJournalEntry,
  effect: async (action, listenerApi) => {
    const original = listenerApi.getOriginalState();
    await persist(
      () => api.deleteJournalEntry(action.payload),
      () =>
        listenerApi.dispatch(hydrateJournalEntries(original.journal.entries)),
      "Не удалось удалить запись — изменение отменено"
    );
  },
});
