import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../index";
import type { Transaction } from "./financeSlice";

export const selectTransactions = (state: RootState) =>
  state.finance.transactions;

export const selectTransactionsInRange = createSelector(
  [
    selectTransactions,
    (_: RootState, from: string) => from,
    (_: RootState, _from: string, to: string) => to,
  ],
  (transactions, from, to) =>
    transactions.filter((t) => t.date >= from && t.date <= to)
);

const net = (list: Transaction[]) =>
  list.reduce(
    (acc, t) => acc + (t.type === "income" ? t.amount : -t.amount),
    0
  );

export const selectNetInRange = createSelector(
  [selectTransactionsInRange],
  net
);

const sumByType = (list: Transaction[], type: Transaction["type"]) =>
  list.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0);

export const selectPeriodTotals = createSelector(
  [selectTransactionsInRange],
  (transactions) => {
    const income = sumByType(transactions, "income");
    const expense = sumByType(transactions, "expense");
    return { income, expense, balance: income - expense };
  }
);

export const selectSpentOnDate = createSelector(
  [selectTransactions, (_: RootState, dateKey: string) => dateKey],
  (transactions, dateKey) =>
    sumByType(
      transactions.filter((t) => t.date === dateKey),
      "expense"
    )
);
