import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  ListChecks,
  MoreVertical,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { addDays, format, startOfWeek } from "date-fns";
import { ru } from "date-fns/locale";
import { HabitCheckinButton } from "../components/habits/HabitCheckinButton";
import { HabitModal } from "../components/habits/HabitModal";
import { HabitTodayItem } from "../components/habits/HabitTodayItem";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";
import { plural } from "../lib/format";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  removeHabit,
  selectBestStreak,
  selectHabits,
  selectWeekProgress,
  toggleHabitCheckin,
} from "../store/habits";

const DAY_FORMAT = "yyyy-MM-dd";

export function HabitsPage() {
  const dispatch = useAppDispatch();
  const habits = useAppSelector(selectHabits);

  const [modalOpen, setModalOpen] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const pendingHabit = habits.find((h) => h.id === pendingId);

  useEffect(() => {
    if (!menuId) return;
    const close = () => setMenuId(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuId]);

  const [weekOffset, setWeekOffset] = useState(0);

  const today = new Date();
  const todayKey = format(today, DAY_FORMAT);
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
  const currentWeekStartKey = format(currentWeekStart, DAY_FORMAT);
  const currentWeekEndKey = format(addDays(currentWeekStart, 6), DAY_FORMAT);
  const weekStart = addDays(currentWeekStart, weekOffset * 7);
  const weekStartKey = format(weekStart, DAY_FORMAT);
  const weekEndKey = format(addDays(weekStart, 6), DAY_FORMAT);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const weekCountOf = (checkins: string[]) =>
    checkins.filter((d) => d >= currentWeekStartKey && d <= currentWeekEndKey)
      .length;

  const weekPercent = useAppSelector((s) =>
    selectWeekProgress(s, weekStartKey, weekEndKey)
  );
  const bestStreak = useAppSelector(selectBestStreak);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Привычки"
        subtitle={
          <>
            {habits.length}{" "}
            {plural(habits.length, ["привычка", "привычки", "привычек"])} •
            неделя {format(weekStart, "d MMM", { locale: ru })} —{" "}
            {format(addDays(weekStart, 6), "d MMM", { locale: ru })}
          </>
        }
        actions={
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Предыдущая неделя"
                onClick={() => setWeekOffset((value) => value - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Следующая неделя"
                disabled={weekOffset >= 0}
                onClick={() => setWeekOffset((value) => value + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink disabled:pointer-events-none disabled:opacity-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={16} />
              Привычка
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Сегодня" className="lg:col-span-2">
          {habits.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              text="Привычек пока нет — добавьте первую"
              action={
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  <Plus size={16} />
                  Привычка
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-line">
              {habits.map((habit) => {
                const menuOpen = menuId === habit.id;
                return (
                  <HabitTodayItem
                    key={habit.id}
                    habit={habit}
                    today={today}
                    onToggle={() =>
                      dispatch(
                        toggleHabitCheckin({ habitId: habit.id, date: todayKey })
                      )
                    }
                    weekCount={weekCountOf(habit.checkins)}
                    trailing={
                      <>
                        <button
                          type="button"
                          aria-label={`Меню привычки «${habit.name}»`}
                          aria-expanded={menuOpen}
                          onClick={(event) => {
                            event.stopPropagation();
                            setMenuId(menuOpen ? null : habit.id);
                          }}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
                        >
                          <MoreVertical size={16} />
                        </button>
                        {menuOpen && (
                          <div
                            onClick={(event) => event.stopPropagation()}
                            className="absolute right-0 top-[calc(100%-4px)] z-20 min-w-[140px] rounded-btn border border-line bg-surface p-1 shadow-card"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setPendingId(habit.id);
                                setMenuId(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-[8px] px-3 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/10"
                            >
                              <Trash2 size={14} />
                              Удалить
                            </button>
                          </div>
                        )}
                      </>
                    }
                  />
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Статистика">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-success/10 text-success">
                <Target size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] text-muted">Выполнение за неделю</p>
                <p className="mt-0.5 text-xl font-bold lg:text-2xl">
                  {weekPercent}%
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-warning/10 text-warning">
                <Flame size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] text-muted">Лучшая серия</p>
                <p className="mt-0.5 text-xl font-bold lg:text-2xl">
                  {bestStreak} {plural(bestStreak, ["день", "дня", "дней"])}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Неделя">
        {habits.length === 0 ? (
          <p className="text-sm text-muted">
            Добавьте привычку, чтобы отмечать чек-ины.
          </p>
        ) : (
          <div className="grid grid-cols-[minmax(120px,1.2fr)_repeat(7,minmax(24px,1fr))] items-center gap-x-1 gap-y-2.5">
            <span />
            {weekDays.map((date) => {
              const key = format(date, DAY_FORMAT);
              const isToday = key === todayKey;
              const weekday = format(date, "EEEEEE", { locale: ru });
              return (
                <span key={key} className="text-center">
                  <span
                    className={`block text-xs font-semibold ${
                      isToday ? "text-primary" : "text-ink"
                    }`}
                  >
                    {weekday.charAt(0).toUpperCase() + weekday.slice(1)}
                  </span>
                  <span
                    className={`block text-[11px] sm:hidden ${
                      isToday ? "text-primary" : "text-muted"
                    }`}
                  >
                    {format(date, "d")}
                  </span>
                  <span
                    className={`hidden text-[11px] sm:block ${
                      isToday ? "text-primary" : "text-muted"
                    }`}
                  >
                    {format(date, "d MMM", { locale: ru })}
                  </span>
                </span>
              );
            })}
            {habits.map((habit) => (
              <div key={habit.id} className="contents">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: habit.color }}
                  />
                  <span className="truncate text-sm font-medium">
                    {habit.name}
                  </span>
                </span>
                {weekDays.map((date) => {
                  const key = format(date, DAY_FORMAT);
                  return (
                    <HabitCheckinButton
                      key={key}
                      variant="grid"
                      color={habit.color}
                      done={habit.checkins.includes(key)}
                      disabled={key > todayKey}
                      onToggle={() =>
                        dispatch(
                          toggleHabitCheckin({ habitId: habit.id, date: key })
                        )
                      }
                      label={`${habit.name}, ${format(date, "d MMMM", {
                        locale: ru,
                      })}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </Card>

      {modalOpen && <HabitModal onClose={() => setModalOpen(false)} />}

      {pendingHabit && (
        <ConfirmDialog
          title="Удалить привычку?"
          description={`Привычка «${pendingHabit.name}» и все её чек-ины будут удалены безвозвратно.`}
          onConfirm={() => dispatch(removeHabit(pendingHabit.id))}
          onClose={() => setPendingId(null)}
        />
      )}
    </div>
  );
}
