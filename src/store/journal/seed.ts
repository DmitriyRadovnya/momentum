import { format, subDays } from "date-fns";
import type { JournalEntry } from "./journalSlice";

const DAY_FORMAT = "yyyy-MM-dd";

const uid = () => crypto.randomUUID();
const day = (offset: number) => format(subDays(new Date(), offset), DAY_FORMAT);

export function seedEntries(): JournalEntry[] {
  return [
    {
      id: uid(),
      title: "Утренняя пробежка",
      kind: "win",
      text: "Выбрался на пробежку до завтрака. Темп лёгкий, дышалось хорошо — хочу закрепить привычку.",
      result: "Пробежал 5км",
      mood: "great",
      tags: ["спорт", "здоровье"],
      date: day(0),
    },
    {
      id: uid(),
      title: "Закрыл спринт на работе",
      kind: "task",
      text: "Доделал дашборд и закрыл три давних тикета. Вечером устал, но доволен результатом.",
      mood: "ok",
      tags: ["работа"],
      date: day(1),
    },
    {
      id: uid(),
      title: "Премия за проект",
      kind: "win",
      text: "Получил премию за запуск проекта. Часть отложу на отпуск, остальное — в бюджет.",
      result: "+15 000 ₽",
      mood: "great",
      tags: ["работа", "финансы"],
      date: day(3),
    },
    {
      id: uid(),
      title: "День без фокуса",
      kind: "note",
      text: "Много встреч, мало сосредоточенной работы. Вечером просто отдыхал и смотрел сериал.",
      mood: "bad",
      tags: ["заметки"],
      date: day(5),
    },
  ];
}
