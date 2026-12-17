import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "./auth";
import { financeReducer } from "./finance";
import { habitsReducer } from "./habits";
import { journalReducer } from "./journal";
import { syncReducer } from "./syncSlice";
import { syncListenerMiddleware } from "./sync";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    finance: financeReducer,
    habits: habitsReducer,
    journal: journalReducer,
    sync: syncReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(syncListenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
