import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Habit = {
  id: string;
  name: string;
  color: string;
  targetPerWeek: number;
  checkins: string[];
  reminder?: string;
};

type HabitsState = {
  habits: Habit[];
};

const initialState: HabitsState = {
  habits: [],
};

const habitsSlice = createSlice({
  name: "habits",
  initialState,
  reducers: {
    hydrateHabits(state, action: PayloadAction<Habit[]>) {
      state.habits = action.payload;
    },
    addHabit(state, action: PayloadAction<Habit>) {
      state.habits.unshift(action.payload);
    },
    removeHabit(state, action: PayloadAction<string>) {
      state.habits = state.habits.filter((h) => h.id !== action.payload);
    },
    toggleHabitCheckin(
      state,
      action: PayloadAction<{ habitId: string; date: string }>
    ) {
      const { habitId, date } = action.payload;
      const habit = state.habits.find((h) => h.id === habitId);
      if (!habit) return;
      const index = habit.checkins.indexOf(date);
      if (index >= 0) {
        habit.checkins.splice(index, 1);
      } else {
        habit.checkins.push(date);
        habit.checkins.sort();
      }
    },
  },
});

export const { hydrateHabits, addHabit, removeHabit, toggleHabitCheckin } =
  habitsSlice.actions;
export const habitsReducer = habitsSlice.reducer;
