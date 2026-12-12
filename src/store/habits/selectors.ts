import { createSelector } from "@reduxjs/toolkit";
import { parseISO } from "date-fns";
import type { RootState } from "../index";
import { longestStreak, streakOf } from "../../lib/streak";

export const selectHabits = (state: RootState) => state.habits.habits;

export const selectDoneCountOn = createSelector(
  [selectHabits, (_: RootState, dateKey: string) => dateKey],
  (habits, dateKey) => habits.filter((h) => h.checkins.includes(dateKey)).length
);

export const selectOverallStreak = createSelector(
  [selectHabits, (_: RootState, dateKey: string) => dateKey],
  (habits, dateKey) =>
    streakOf(
      habits.flatMap((h) => h.checkins),
      parseISO(dateKey)
    )
);

export const selectWeekProgress = createSelector(
  [
    selectHabits,
    (_: RootState, from: string) => from,
    (_: RootState, _from: string, to: string) => to,
  ],
  (habits, from, to) => {
    const targetSum = habits.reduce((acc, h) => acc + h.targetPerWeek, 0);
    const doneSum = habits.reduce(
      (acc, h) =>
        acc +
        Math.min(
          h.checkins.filter((d) => d >= from && d <= to).length,
          h.targetPerWeek
        ),
      0
    );
    return targetSum ? Math.min(100, Math.round((doneSum / targetSum) * 100)) : 0;
  }
);

export const selectBestStreak = createSelector([selectHabits], (habits) =>
  habits.reduce((acc, h) => Math.max(acc, longestStreak(h.checkins)), 0)
);
