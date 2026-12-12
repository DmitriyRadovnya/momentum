import { format, startOfMonth, subDays, subMonths } from "date-fns";
import type { Transaction } from "./financeSlice";

const DAY_FORMAT = "yyyy-MM-dd";

const uid = () => crypto.randomUUID();
const day = (offset: number) => format(subDays(new Date(), offset), DAY_FORMAT);

export function seedTransactions(): Transaction[] {
  const expense = (
    offset: number,
    amount: number,
    category: string,
    note?: string
  ): Transaction => ({
    id: uid(),
    type: "expense",
    amount,
    category,
    date: day(offset),
    note,
  });
  const salary = (date: Date): Transaction => ({
    id: uid(),
    type: "income",
    amount: 85000,
    category: "Зарплата",
    date: format(date, DAY_FORMAT),
    note: "Зарплата",
  });

  const now = new Date();
  return [
    expense(0, 850, "Продукты", "Продукты на неделю"),
    expense(0, 350, "Кафе", "Кофе с собой"),
    expense(1, 120, "Транспорт", "Метро"),
    expense(1, 480, "Кафе", "Обед с коллегами"),
    expense(2, 1240, "Продукты"),
    expense(3, 900, "Развлечения", "Кино"),
    expense(4, 299, "Подписки", "Музыка"),
    expense(5, 760, "Продукты"),
    expense(5, 1500, "Здоровье", "Аптека"),
    expense(6, 120, "Транспорт", "Метро"),
    expense(7, 620, "Кафе"),
    expense(8, 1830, "Продукты"),
    expense(9, 450, "Другое", "Хозтовары"),
    expense(10, 120, "Транспорт", "Метро"),
    expense(11, 6500, "Жилье", "Коммуналка"),
    expense(12, 940, "Продукты"),
    expense(13, 380, "Кафе", "Кофе с собой"),
    expense(14, 1200, "Развлечения", "Концерт"),
    expense(15, 199, "Подписки", "Облако"),
    expense(16, 1120, "Продукты"),
    expense(17, 800, "Здоровье", "Витамины"),
    expense(18, 120, "Транспорт", "Метро"),
    expense(19, 540, "Кафе"),
    expense(20, 1675, "Продукты"),
    expense(22, 2300, "Другое", "Подарок"),
    expense(24, 890, "Продукты"),
    salary(startOfMonth(now)),
    salary(startOfMonth(subMonths(now, 1))),
  ];
}
