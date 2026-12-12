import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { seedTransactions } from "./seed";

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
  transactions: seedTransactions(),
};

const financeSlice = createSlice({
  name: "finance",
  initialState,
  reducers: {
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

export const { addTransaction, removeTransaction } = financeSlice.actions;
export const financeReducer = financeSlice.reducer;
