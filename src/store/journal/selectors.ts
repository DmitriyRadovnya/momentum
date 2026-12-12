import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../index";

export const selectEntries = (state: RootState) => state.journal.entries;

export const selectSortedEntries = createSelector([selectEntries], (entries) =>
  [...entries].sort((a, b) => b.date.localeCompare(a.date))
);

export const selectLatestEntries = createSelector(
  [selectSortedEntries],
  (entries) => entries.slice(0, 2)
);

export const selectEntryById = (state: RootState, id: string | undefined) =>
  state.journal.entries.find((e) => e.id === id);

export const selectEntryCountOn = createSelector(
  [selectEntries, (_: RootState, dateKey: string) => dateKey],
  (entries, dateKey) => entries.filter((e) => e.date === dateKey).length
);

export const selectEntryCountInRange = createSelector(
  [
    selectEntries,
    (_: RootState, from: string) => from,
    (_: RootState, _from: string, to: string) => to,
  ],
  (entries, from, to) =>
    entries.filter((e) => e.date >= from && e.date <= to).length
);
