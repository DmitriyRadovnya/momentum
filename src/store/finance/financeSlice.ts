import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Transaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string;
  note?: string;
};

type FinanceState = {
  transactions: Transaction[];
};

const initialState: FinanceState = {
  transactions: [],
};

const financeSlice = createSlice({
  name: "finance",
  initialState,
  reducers: {
    hydrateTransactions(state, action: PayloadAction<Transaction[]>) {
      state.transactions = action.payload;
    },
    addTransaction(state, action: PayloadAction<Transaction>) {
      state.transactions.unshift(action.payload);
    },
    removeTransaction(state, action: PayloadAction<string>) {
      state.transactions = state.transactions.filter(
        (t) => t.id !== action.payload
      );
    },
  },
});

export const { hydrateTransactions, addTransaction, removeTransaction } =
  financeSlice.actions;
export const financeReducer = financeSlice.reducer;
