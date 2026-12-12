import { differenceInCalendarDays, format, parseISO, subDays } from "date-fns";

const DAY_FORMAT = "yyyy-MM-dd";

// Серия считается до сегодня, а если сегодня ещё нет чек-ина — до вчера.
export function streakOf(checkins: string[], today: Date): number {
  const dates = new Set(checkins);
  let cursor = dates.has(format(today, DAY_FORMAT))
    ? today
    : subDays(today, 1);
  let count = 0;
  while (dates.has(format(cursor, DAY_FORMAT))) {
    count += 1;
    cursor = subDays(cursor, 1);
  }
  return count;
}

export function longestStreak(checkins: string[]): number {
  const days = [...new Set(checkins)].sort().map((d) => parseISO(d));
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i += 1) {
    run =
      i > 0 && differenceInCalendarDays(days[i], days[i - 1]) === 1
        ? run + 1
        : 1;
    if (run > best) best = run;
  }
  return best;
}
