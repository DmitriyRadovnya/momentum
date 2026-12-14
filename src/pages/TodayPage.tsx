import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CreditCard,
  Flame,
  Minus,
  NotebookPen,
  PenLine,
  Plus,
  Wallet,
} from "lucide-react";
import {
  endOfMonth,
  format,
  startOfMonth,
  subDays,
  subMonths,
} from "date-fns";
import { ru } from "date-fns/locale";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TransactionModal } from "../components/finance/TransactionModal";
import { HabitModal } from "../components/habits/HabitModal";
import { HabitTodayItem } from "../components/habits/HabitTodayItem";
import { EntryCard } from "../components/journal/EntryCard";
import { JournalEntryModal } from "../components/journal/JournalEntryModal";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { StatCard } from "../components/ui/StatCard";
import { ChartCard } from "../components/ui/ChartCard";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  selectNetInRange,
  selectSpentOnDate,
  selectTransactionsInRange,
} from "../store/finance";
import {
  selectDoneCountOn,
  selectHabits,
  selectOverallStreak,
  toggleHabitCheckin,
} from "../store/habits";
import {
  selectEntryCountInRange,
  selectEntryCountOn,
  selectLatestEntries,
} from "../store/journal";
import { chartTooltipProps, chartXAxisProps } from "../lib/chart";
import { money, moneySigned, plural } from "../lib/format";

const DAY_FORMAT = "yyyy-MM-dd";

type QuickModal = "expense" | "income" | "entry" | "habit";

export function TodayPage() {
  const dispatch = useAppDispatch();
  const [quickModal, setQuickModal] = useState<QuickModal | null>(null);

  const today = new Date();
  const todayKey = format(today, DAY_FORMAT);
  const weekStartKey = format(subDays(today, 6), DAY_FORMAT);

  const monthStart = format(startOfMonth(today), DAY_FORMAT);
  const monthEnd = format(endOfMonth(today), DAY_FORMAT);
  const prevMonth = subMonths(today, 1);
  const prevStart = format(startOfMonth(prevMonth), DAY_FORMAT);
  const prevEnd = format(endOfMonth(prevMonth), DAY_FORMAT);

  const habits = useAppSelector(selectHabits);
  const monthBalance = useAppSelector((s) =>
    selectNetInRange(s, monthStart, monthEnd),
  );
  const prevBalance = useAppSelector((s) =>
    selectNetInRange(s, prevStart, prevEnd),
  );
  const weekTransactions = useAppSelector((s) =>
    selectTransactionsInRange(s, weekStartKey, todayKey),
  );
  const spentToday = useAppSelector((s) => selectSpentOnDate(s, todayKey));
  const doneToday = useAppSelector((s) => selectDoneCountOn(s, todayKey));
  const overallStreak = useAppSelector((s) => selectOverallStreak(s, todayKey));
  const entriesThisWeek = useAppSelector((s) =>
    selectEntryCountInRange(s, weekStartKey, todayKey),
  );
  const entriesToday = useAppSelector((s) => selectEntryCountOn(s, todayKey));
  const latestEntries = useAppSelector(selectLatestEntries);

  const balanceDelta =
    prevBalance !== 0
      ? Math.round(((monthBalance - prevBalance) / Math.abs(prevBalance)) * 100)
      : undefined;

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i);
    const key = format(date, DAY_FORMAT);
    return {
      label: format(date, "d MMM", { locale: ru }),
      amount: weekTransactions
        .filter((t) => t.date === key && t.type === "expense")
        .reduce((acc, t) => acc + t.amount, 0),
    };
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title={`Сегодня, ${format(today, "d MMMM", { locale: ru })}`}
        subtitle={
          <>
            {habits.length}{" "}
            {plural(habits.length, ["привычка", "привычки", "привычек"])} •{" "}
            {moneySigned(-spentToday)} сегодня • {entriesToday}{" "}
            {plural(entriesToday, ["запись", "записи", "записей"])}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="Баланс месяца"
          value={moneySigned(monthBalance)}
          delta={balanceDelta}
          color="primary"
        />
        <StatCard
          icon={CreditCard}
          label="Потрачено сегодня"
          value={moneySigned(-spentToday)}
          color="danger"
        />
        <StatCard
          icon={Flame}
          label="Стрик привычек"
          value={`${overallStreak} ${plural(overallStreak, ["день", "дня", "дней"])}`}
          color="success"
        />
        <StatCard
          icon={NotebookPen}
          label="Записей за неделю"
          value={String(entriesThisWeek)}
          color="violet"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card
          title="Привычки на сегодня"
          className="lg:col-span-2"
          action={
            <Button
              variant="secondary"
              className="h-9 px-3"
              onClick={() => setQuickModal("habit")}
            >
              <Plus size={16} />
              Привычка
            </Button>
          }
        >
          <div className="mb-3">
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="text-muted">Выполнено сегодня</span>
              <span className="font-semibold">
                {doneToday}/{habits.length}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-bg">
              <div
                className="h-full rounded-full bg-success transition-all"
                style={{
                  width: `${habits.length ? (doneToday / habits.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
          <ul className="divide-y divide-line">
            {habits.map((habit) => (
              <HabitTodayItem
                key={habit.id}
                habit={habit}
                today={today}
                onToggle={() =>
                  dispatch(toggleHabitCheckin({ habitId: habit.id, date: todayKey }))
                }
              />
            ))}
          </ul>
        </Card>

        <Card title="Быстро добавить">
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setQuickModal("expense")}
              className="flex h-12 w-full items-center gap-3 rounded-btn bg-danger/10 px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger/20"
            >
              <Minus size={18} />
              Расход
            </button>
            <button
              type="button"
              onClick={() => setQuickModal("income")}
              className="flex h-12 w-full items-center gap-3 rounded-btn bg-success/10 px-4 text-sm font-semibold text-success transition-colors hover:bg-success/20"
            >
              <Plus size={18} />
              Доход
            </button>
            <button
              type="button"
              onClick={() => setQuickModal("entry")}
              className="flex h-12 w-full items-center gap-3 rounded-btn bg-primary/10 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <PenLine size={18} />
              Запись
            </button>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Расходы за 7 дней" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--line)"
              />
              <XAxis {...chartXAxisProps} dataKey="label" />
              <YAxis hide />
              <Tooltip
                {...chartTooltipProps}
                cursor={{ fill: "var(--bg)" }}
                formatter={(value) => money(Number(value))}
              />
              <Bar
                dataKey="amount"
                fill="#EF4444"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card title="Дневник" className="flex flex-col">
          {latestEntries.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              text="Записей пока нет — добавьте первую"
            />
          ) : (
            <div className="flex flex-1 flex-col gap-4">
              {latestEntries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} compact />
              ))}
              <Link
                to="/journal"
                className="mt-auto inline-flex h-10 items-center justify-center rounded-btn border border-line bg-surface text-sm font-medium transition-colors hover:bg-bg"
              >
                Открыть дневник
              </Link>
            </div>
          )}
        </Card>
      </div>

      {quickModal === "expense" && (
        <TransactionModal
          initialType="expense"
          onClose={() => setQuickModal(null)}
        />
      )}
      {quickModal === "income" && (
        <TransactionModal
          initialType="income"
          onClose={() => setQuickModal(null)}
        />
      )}
      {quickModal === "entry" && (
        <JournalEntryModal onClose={() => setQuickModal(null)} />
      )}
      {quickModal === "habit" && (
        <HabitModal onClose={() => setQuickModal(null)} />
      )}
    </div>
  );
}
