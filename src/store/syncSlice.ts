import { createAction, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type SyncStatus = "idle" | "loading" | "ready" | "error";

type SyncState = {
  status: SyncStatus;
};

const initialState: SyncState = {
  status: "idle",
};

const syncSlice = createSlice({
  name: "sync",
  initialState,
  reducers: {
    setSyncStatus(state, action: PayloadAction<SyncStatus>) {
      state.status = action.payload;
    },
  },
});

export const { setSyncStatus } = syncSlice.actions;
export const syncReducer = syncSlice.reducer;

// Повторная гидрация по кнопке «Повторить» — обрабатывается listener-ом
export const retrySync = createAction("sync/retry");
