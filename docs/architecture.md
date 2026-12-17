# Архитектура Momentum

Читать, когда задача затрагивает структуру проекта: новые модули/страницы/маршруты, изменения store, провайдеров, ключей localStorage.

## Карта src/

```
src/
  index.css              — дизайн-токены (docs/design-system.md): CSS-переменные + @theme inline + @custom-variant dark
  App.tsx                — BrowserRouter: гостевые /login, /register, /reset-password (GuestLayout: authenticated → /today);
                           /update-password (AuthLayout, публичный — recovery-сессия делает пользователя authenticated);
                           остальные под RequireAuth+AppLayout: /today (default), /finance, /habits, /journal, /journal/:id, /settings; / и * → /today
  main.tsx               — startSessionSync(store); ThemeProvider > redux Provider (store) > ToastProvider > App
  vite-env.d.ts          — типизация ImportMetaEnv (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY)
  store/                 — Redux Toolkit: configureStore; источник истины — Supabase (RLS по user_id)
    index.ts             — store (finance/habits/journal/auth/sync) + syncListenerMiddleware;
                           типы RootState/AppDispatch
    hooks.ts             — useAppDispatch / useAppSelector (типизированные через .withTypes)
    sync.ts              — listener-middleware: setSession(user) → гидрация трёх таблиц hydrate-редьюсерами,
                           setSession(null) → очистка слайсов; мутации → оптимистичная запись в Supabase,
                           при ошибке откат слайса к getOriginalState() + error-тост через toastBus;
                           retrySync → повтор; счётчики hydrationRun/mutationCount защищают от гонок
    syncSlice.ts         — {status: idle|loading|ready|error}, setSyncStatus, createAction retrySync
    auth/                — authSlice: {user: {id, email|null} | null, status: loading|authenticated|anonymous},
                           экшен setSession; session.ts — startSessionSync(store): getSession +
                           onAuthStateChange → dispatch (включая PASSWORD_RECOVERY из письма-сброса)
    finance/             — financeSlice (тип Transaction, addTransaction/removeTransaction, hydrateTransactions),
                           selectors (selectTransactions, selectTransactionsInRange, selectNetInRange,
                           selectPeriodTotals, selectSpentOnDate)
    habits/              — habitsSlice (тип Habit c опц. reminder?: string, addHabit/removeHabit/
                           toggleHabitCheckin({habitId, date}), hydrateHabits), selectors (selectHabits,
                           selectDoneCountOn, selectOverallStreak, selectWeekProgress, selectBestStreak)
    journal/             — journalSlice (тип JournalEntry, addJournalEntry/updateJournalEntry/removeJournalEntry,
                           hydrateJournalEntries), selectors (selectEntries,
                           selectSortedEntries, selectLatestEntries, selectEntryById,
                           selectEntryCountOn, selectEntryCountInRange)
                           initialState слайсов — пустые массивы (данные приходят из Supabase после логина).
                           Селекторы — createSelector (RTK 2, мемоизация по аргументам);
                           параметризованные вызываются как useAppSelector(s => selectX(s, ...args)).
  lib/
    supabase.ts          — клиент Supabase (createClient из VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY;
                           значения в .env.local, образец — .env.example)
    api.ts               — CRUD поверх supabase: fetch/insert/update/delete по transactions/habits/journal_entries,
                           маппинг row↔модель (target_per_week↔targetPerWeek, reminder time↔HH:mm,
                           checkins date[]↔string[], amount numeric↔number); userId передаётся аргументом
    theme.tsx            — useTheme(): light/dark через класс .dark на <html>, localStorage momentum-theme,
                           дефолт из prefers-color-scheme; инлайн-скрипт в index.html ставит класс до отрисовки
    categories.ts        — CATEGORIES (9 MVP-категорий: иконка lucide + hex из палитры спеки), getCategory()
    format.ts            — money / moneySigned (Intl.NumberFormat ru-RU, RUB, 0 дробей), plural(n, forms)
    streak.ts            — streakOf(checkins, today), longestStreak(checkins)
    journal.ts           — общие константы дневника: MOODS, MOOD_EMOJI/LABEL/TEXT_CLASS/ACTIVE_CLASS, KIND_LABEL
    chart.ts             — chartTooltipProps / chartXAxisProps — общие настройки Recharts (тултип, оси)
    nav.ts               — NAV_ITEMS + SETTINGS_ITEM (используются Sidebar/BottomNav)
  components/
    layout/              — AppLayout (Sidebar ≥1024px / TopBar+BottomNav <1024px; sync loading → спиннер,
                           sync error → EmptyState + «Повторить» = retrySync), Logo,
                           AuthLayout (центрированная Card max-w-sm + лого + тема, Outlet)
    ui/                  — Card, Button, StatCard, ChartCard, EmptyState, Modal, SegmentedTabs,
                           PageHeader, FormFields (FieldLabel/TextField/SelectField/TextareaField/SearchInput;
                           TextField: error?/hint? — border-danger + сообщение/подсказка под полем, aria),
                           Toast (ToastProvider + useToast(): success/error, portal, автозакрытие 4 с),
                           toastBus (emit/subscribe — мост тостов для не-React кода, например sync-listener)
                           (каталог и пропсы — docs/design-system.md)
    auth/                — RequireAuth (loading→null, anonymous→/login), PasswordField (глаз),
                           LoginForm, RegisterForm (состояние «Проверьте почту»), ResetPasswordForm,
                           UpdatePasswordForm, GoogleButton (inline-SVG «G», signInWithOAuth),
                           validation.ts (email; пароль ≥8 + латинские оба регистра + цифра + спецсимвол
                           из набора Supabase — паритет с серверной политикой; PASSWORD_HINT; совпадение;
                           маппинг ошибок Supabase на русский; при входе пароль только непустой)
    finance/             — TransactionModal (форма+сохранение внутри, проп onClose),
                           TransactionsTable (таблица lg + мобильный список, onRemove)
    habits/              — HabitModal, HabitCheckinButton (variant list/grid),
                           HabitTodayItem (строка «сегодня», опц. weekCount/trailing)
    journal/             — JournalEntryModal, EntryCard (compact для /today) + TagList, MoodButton (mood|«all»)
  pages/                 — TodayPage, FinancePage, HabitsPage, JournalPage, JournalEntryPage (/journal/:id),
                           SettingsPage (+ блок «Аккаунт»: email, «Выйти»),
                           LoginPage, RegisterPage, ResetPasswordPage, UpdatePasswordPage
```

## TypeScript

strict, `verbatimModuleSyntax` (типы — только через `import type`), `noUnusedLocals`/`noUnusedParameters`. Проверка типов — `tsc --noEmit` внутри `npm run build`.

## Хранилище

- Бизнес-данные — в Supabase (таблицы public.transactions/habits/journal_entries, RLS `auth.uid() = user_id`); store — клиентский кеш: гидрация при логине, оптимистичные мутации с откатом при ошибке. localStorage для данных больше не используется (старый ключ momentum-data-v1 не читается).
- `momentum-theme` — light/dark.
- Сессия Supabase — в своём хранилище supabase-js.
- `.env.local` — VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY (gitignored, образец — .env.example); ключ publishable — публичный, доступ к данным ограничивает RLS.

## База данных (Supabase, project-ref qhvjwhawylhnbispjjkz)

Миграции применяются через Supabase MCP (`apply_migration`), история — в dashboard.
- `create_core_tables` — три таблицы: uuid PK (default gen_random_uuid(), клиентские id принимаются), user_id → auth.users on delete cascade, check-констрейнты на type/kind/mood/target_per_week/amount, date[]/text[] для checkins/tags, timestamptz created_at; индексы (user_id, date desc) / (user_id); RLS enabled + политика `for all to authenticated using/with check ((select auth.uid()) = user_id)`; гранты select/insert/update/delete только authenticated.
- `revoke_rls_auto_enable_public_execute` — revoke execute на платформенной public.rls_auto_enable() с anon/authenticated/public (security-advisor).

## Information Architecture (из спеки, раздел 2)

```
- /today (Дашборд Сегодня) — по умолчанию
- /finance (Финансы)
  - /finance/transactions   ← не реализовано: транзакции живут внутри /finance
  - /finance/budgets        ← не реализовано: бюджеты вне выполненных шагов
- /habits (Привычки)
- /journal (Дневник)
  - /journal/:id            ← реализовано (JournalEntryPage)
- /settings (Настройки + тема + аккаунт/выход)

Авторизация (добавлено поверх спеки, Supabase):
- /login, /register, /reset-password — гостевые (залогиненный → /today)
- /update-password — публичный (recovery-сессия из письма)
- остальные роуты — под RequireAuth (без сессии → /login)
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

В коде тип `Habit` дополнительно имеет опциональное `reminder?: string` (HH:mm) — добавлено на шаге 3 под модалку «Новая привычка». Хранилище: `src/store/` — Redux Toolkit (слайсы finance/habits/journal + селекторы) поверх Supabase (см. «База данных»); новые пользователи начинают с пустых данных, сид-данные удалены.