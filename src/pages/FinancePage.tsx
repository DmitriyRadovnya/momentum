import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  PieChart as PieChartIcon,
  Plus,
  Receipt,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
} from "date-fns";
import { ru } from "date-fns/locale";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TransactionModal } from "../components/finance/TransactionModal";
import { TransactionsTable } from "../components/finance/TransactionsTable";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ChartCard } from "../components/ui/ChartCard";
import { EmptyState } from "../components/ui/EmptyState";
import { SearchInput, SelectField } from "../components/ui/FormFields";
import { PageHeader } from "../components/ui/PageHeader";
import { SegmentedTabs } from "../components/ui/SegmentedTabs";
import { StatCard } from "../components/ui/StatCard";
import { CATEGORIES } from "../lib/categories";
import { chartTooltipProps, chartXAxisProps } from "../lib/chart";
import { money, moneySigned } from "../lib/format";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  removeTransaction,
  selectPeriodTotals,
  selectTransactionsInRange,
  type Transaction,
} from "../store/finance";

const DAY_FORMAT = "yyyy-MM-dd";

function sumByType(list: Transaction[], type: Transaction["type"]) {
  return list
    .filter((t) => t.type === type)
    .reduce((acc, t) => acc + t.amount, 0);
}

export function FinancePage() {
  const dispatch = useAppDispatch();

  const [period, setPeriod] = useState<"month" | "year">("month");
  const [offset, setOffset] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const now = new Date();
  const base = period === "month" ? addMonths(now, offset) : addYears(now, offset);
  const rangeStart = format(
    period === "month" ? startOfMonth(base) : startOfYear(base),
    DAY_FORMAT
  );
  const rangeEnd = format(
    period === "month" ? endOfMonth(base) : endOfYear(base),
    DAY_FORMAT
  );
  const periodTransactions = useAppSelector((s) =>
    selectTransactionsInRange(s, rangeStart, rangeEnd)
  );
  const { income, expense, balance } = useAppSelector((s) =>
    selectPeriodTotals(s, rangeStart, rangeEnd)
  );

  const periodLabel =
    period === "month"
      ? format(base, "LLLL yyyy", { locale: ru })
      : `${format(base, "yyyy")} год`;
  const periodTitle = periodLabel.charAt(0).toUpperCase() + periodLabel.slice(1);

  const chartData =
    period === "month"
      ? eachDayOfInterval({
          start: startOfMonth(base),
          end: endOfMonth(base),
        }).map((date) => {
          const key = format(date, DAY_FORMAT);
          const dayList = periodTransactions.filter((t) => t.date === key);
          return {
            label: format(date, "d MMM", { locale: ru }),
            income: sumByType(dayList, "income"),
            expense: sumByType(dayList, "expense"),
          };
        })
      : Array.from({ length: 12 }, (_, month) => {
          const monthDate = new Date(base.getFullYear(), month, 1);
          const prefix = format(monthDate, "yyyy-MM");
          const monthList = periodTransactions.filter((t) =>
            t.date.startsWith(prefix)
          );
          return {
            label: format(monthDate, "LLL", { locale: ru }),
            income: sumByType(monthList, "income"),
            expense: sumByType(monthList, "expense"),
          };
        });

  const donutData = CATEGORIES.map((category) => ({
    name: category.name,
    color: category.color,
    value: sumByType(
      periodTransactions.filter((t) => t.category === category.name),
      "expense"
    ),
  })).filter((item) => item.value > 0);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredTransactions = periodTransactions
    .filter(
      (t) => categoryFilter === "all" || t.category === categoryFilter
    )
    .filter(
      (t) =>
        normalizedQuery === "" ||
        t.category.toLowerCase().includes(normalizedQuery) ||
        (t.note ?? "").toLowerCase().includes(normalizedQuery)
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-4">
      <PageHeader
        title="Финансы"
        subtitle={periodTitle}
        actions={
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={period === "month" ? "Предыдущий месяц" : "Предыдущий год"}
                onClick={() => setOffset((value) => value - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label={period === "month" ? "Следующий месяц" : "Следующий год"}
                onClick={() => setOffset((value) => value + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <SegmentedTabs
              options={[
                { value: "month", label: "Месяц" },
                { value: "year", label: "Год" },
              ]}
              value={period}
              onChange={(value) => {
                setPeriod(value);
                setOffset(0);
              }}
            />
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={16} />
              Транзакция
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StatCard
          icon={TrendingUp}
          label="Доход"
          value={money(income)}
          color="success"
        />
        <StatCard
          icon={TrendingDown}
          label="Расход"
          value={money(expense)}
          color="danger"
        />
        <StatCard
          icon={Wallet}
          label="Остаток"
          value={moneySigned(balance)}
          color="primary"
          valueClassName={balance >= 0 ? "text-success" : "text-danger"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Динамика" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="finance-income" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="finance-expense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--line)"
              />
              <XAxis
                {...chartXAxisProps}
                dataKey="label"
                interval="preserveStartEnd"
                minTickGap={20}
              />
              <YAxis hide />
              <Tooltip
                {...chartTooltipProps}
                cursor={{ stroke: "var(--line)" }}
                formatter={(value) => money(Number(value))}
              />
              <Area
                type="monotone"
                dataKey="income"
                name="Доход"
                stroke="#22C55E"
                strokeWidth={2}
                fill="url(#finance-income)"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="expense"
                name="Расход"
                stroke="#EF4444"
                strokeWidth={2}
                fill="url(#finance-expense)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="По категориям">
          {donutData.length === 0 ? (
            <EmptyState icon={PieChartIcon} text="Расходов за период нет" />
          ) : (
            <div className="flex h-full flex-col">
              <div className="relative min-h-0 flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="88%"
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {donutData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      {...chartTooltipProps}
                      formatter={(value) => money(Number(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-muted">Расход</span>
                  <span className="text-sm font-bold">{money(expense)}</span>
                </div>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
                {donutData.map((item) => (
                  <li key={item.name} className="flex items-center gap-1.5 text-xs">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-muted">{item.name}</span>
                    <span className="ml-auto font-medium">
                      {Math.round((item.value / expense) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ChartCard>
      </div>

      <Card title="Последние транзакции">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Поиск по категории или комментарию"
            aria-label="Поиск транзакций"
            className="flex-1"
          />
          <SelectField
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Фильтр по категории"
            className="sm:w-48"
          >
            <option value="all">Все категории</option>
            {CATEGORIES.map((category) => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </SelectField>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            text="Транзакции не найдены — измените фильтры или добавьте новую"
            action={
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                <Plus size={16} />
                Транзакция
              </Button>
            }
          />
        ) : (
          <TransactionsTable
            transactions={filteredTransactions}
            onRemove={(id) => dispatch(removeTransaction(id))}
          />
        )}
      </Card>

      {modalOpen && (
        <TransactionModal onClose={() => setModalOpen(false)} />
      )}
    </div>
  );
}
