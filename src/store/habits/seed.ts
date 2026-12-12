import { format, subDays } from "date-fns";
import type { Habit } from "./habitsSlice";

const DAY_FORMAT = "yyyy-MM-dd";

const uid = () => crypto.randomUUID();
const day = (offset: number) => format(subDays(new Date(), offset), DAY_FORMAT);

export function seedHabits(): Habit[] {
  const checkins = (offsets: number[]) => offsets.map(day).sort();
  return [
    {
      id: uid(),
      name: "Спорт",
      color: "#8B5CF6",
      targetPerWeek: 3,
      checkins: checkins([1, 2, 3, 6, 8, 10, 12]),
    },
    {
      id: uid(),
      name: "Читать 20 мин",
      color: "#06B6D4",
      targetPerWeek: 7,
      checkins: checkins([0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 13]),
    },
    {
      id: uid(),
      name: "Без сладкого",
      color: "#EC4899",
      targetPerWeek: 7,
      checkins: checkins([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]),
    },
    {
      id: uid(),
      name: "Английский",
      color: "#F59E0B",
      targetPerWeek: 5,
      checkins: checkins([0, 1, 3, 4, 6, 9, 11, 13]),
    },
  ];
}
