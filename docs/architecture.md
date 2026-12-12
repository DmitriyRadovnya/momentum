# Архитектура Momentum

Читать, когда задача затрагивает структуру проекта: новые модули/страницы/маршруты, изменения store, провайдеров, ключей localStorage.

## Карта src/

```
src/
  index.css              — дизайн-токены (docs/design-system.md): CSS-переменные + @theme inline + @custom-variant dark
  App.tsx                — BrowserRouter: /today (default), /finance, /habits, /journal, /journal/:id, /settings; / и * → /today
  main.tsx               — ThemeProvider > redux Provider (store) > App
  store/                 — Redux Toolkit: configureStore + персист в localStorage (ключ momentum-data-v1)
    index.ts             — store (finance/habits/journal), preloadedState из localStorage,
                           подписка на сохранение; типы RootState/AppDispatch
    hooks.ts             — useAppDispatch / useAppSelector (типизированные через .withTypes)
    persistence.ts       — loadPersistedState / saveState: плоский формат {transactions, habits, entries}
                           (совместим с данными до миграции на RTK)
    finance/             — financeSlice (тип Transaction, addTransaction/removeTransaction),
                           selectors (selectTransactions, selectTransactionsInRange, selectNetInRange,
                           selectPeriodTotals, selectSpentOnDate), seed
    habits/              — habitsSlice (тип Habit c опц. reminder?: string, addHabit/removeHabit/
                           toggleHabitCheckin({habitId, date})), selectors (selectHabits,
                           selectDoneCountOn, selectOverallStreak, selectWeekProgress, selectBestStreak), seed
    journal/             — journalSlice (тип JournalEntry, addJournalEntry), selectors (selectEntries,
                           selectSortedEntries, selectLatestEntries, selectEntryById,
                           selectEntryCountOn, selectEntryCountInRange), seed
                           Селекторы — createSelector (RTK 2, мемоизация по аргументам);
                           параметризованные вызываются как useAppSelector(s => selectX(s, ...args)).
                           Сид каждого слайса — initialState, даты относительно сегодня.
  lib/
    theme.tsx            — useTheme(): light/dark через класс .dark на <html>, localStorage momentum-theme,
                           дефолт из prefers-color-scheme; инлайн-скрипт в index.html ставит класс до отрисовки
    categories.ts        — CATEGORIES (9 MVP-категорий: иконка lucide + hex из палитры спеки), getCategory()
    format.ts            — money / moneySigned (Intl.NumberFormat ru-RU, RUB, 0 дробей), plural(n, forms)
    streak.ts            — streakOf(checkins, today), longestStreak(checkins)
    journal.ts           — общие константы дневника: MOODS, MOOD_EMOJI/LABEL/TEXT_CLASS/ACTIVE_CLASS, KIND_LABEL
    chart.ts             — chartTooltipProps / chartXAxisProps — общие настройки Recharts (тултип, оси)
    nav.ts               — NAV_ITEMS + SETTINGS_ITEM (используются Sidebar/BottomNav)
  components/
    layout/              — AppLayout (Sidebar ≥1024px / TopBar+BottomNav <1024px), Logo
    ui/                  — Card, Button, StatCard, ChartCard, EmptyState, Modal, SegmentedTabs,
                           PageHeader, FormFields (FieldLabel/TextField/SelectField/TextareaField/SearchInput)
                           (каталог и пропсы — docs/design-system.md)
    finance/             — TransactionModal (форма+сохранение внутри, проп onClose),
                           TransactionsTable (таблица lg + мобильный список, onRemove)
    habits/              — HabitModal, HabitCheckinButton (variant list/grid),
                           HabitTodayItem (строка «сегодня», опц. weekCount/trailing)
    journal/             — JournalEntryModal, EntryCard (compact для /today) + TagList, MoodButton (mood|«all»)
  pages/                 — TodayPage, FinancePage, HabitsPage, JournalPage, JournalEntryPage (/journal/:id), SettingsPage
```

## TypeScript

strict, `verbatimModuleSyntax` (типы — только через `import type`), `noUnusedLocals`/`noUnusedParameters`. Проверка типов — `tsc --noEmit` внутри `npm run build`.

## Хранилище

- `momentum-data-v1` — данные store (transactions/habits/entries), персист через store.subscribe на каждый dispatch; при пустом/повреждённом хранилище используется initialState слайсов (сид, даты относительно сегодня).
- `momentum-theme` — light/dark.

## Information Architecture (из спеки, раздел 2)

```
- /today (Дашборд Сегодня) — по умолчанию
- /finance (Финансы)
  - /finance/transactions   ← не реализовано: транзакции живут внутри /finance
  - /finance/budgets        ← не реализовано: бюджеты вне выполненных шагов
- /habits (Привычки)
- /journal (Дневник)
  - /journal/:id            ← реализовано (JournalEntryPage)
- /settings (Настройки + тема)
```

## Модели данных (из спеки, раздел 6)

```ts
type Transaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string;
  note?: string;
};
type Habit = {
  id: string;
  name: string;
  color: string;
  targetPerWeek: number;
  checkins: string[];
}; // checkins = ['2026-12-07', ...]
type JournalEntry = {
  id: string;
  title: string;
  kind: "win" | "task" | "note";
  text: string;
  result?: string;
  mood: "great" | "ok" | "bad";
  tags: string[];
  date: string;
};
```

В коде тип `Habit` дополнительно имеет опциональное `reminder?: string` (HH:mm) — добавлено на шаге 3 под модалку «Новая привычка». Хранилище: `src/store/` — Redux Toolkit (слайсы finance/habits/journal + селекторы) + localStorage + сид-данные при первом запуске.