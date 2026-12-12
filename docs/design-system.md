# Дизайн-система Momentum

Читать, когда задача затрагивает UI: вёрстка, цвета, темы, компоненты, графики, адаптив. Перенесено из UI-SPEC.md (разделы 2–4) + рабочая выжимка по коду; исходный файл удалён.

## Токены: цвета (светлая / тёмная)

- Bg: #F7F8FA / #0F1115
- Surface (карточки): #FFFFFF / #171A21; border: #E8EAED / #262B36; radius 16px
- Text primary: #14171C / #F2F4F7; secondary: #6B7280 / #9AA3B2
- Primary (акцент, кнопки/активные табы): #4F7CFF
- Success (доход/стрик): #22C55E; Danger (расход): #EF4444; Warning (бюджет на исходе): #F59E0B
- Habit colors: #8B5CF6, #06B6D4, #EC4899, #F59E0B
- Mood: отлично #22C55E, норм #4F7CFF, плохо #EF4444

Механика в src/index.css: переменные `--bg/--surface/--line/--ink/--muted` переключаются классом `.dark` на `<html>`; `@theme inline` маппит их в утилиты; `@custom-variant dark` объявлен для редких случаев. Отдельные `dark:`-классы для цветов обычно не нужны. Для Recharts/инлайн-стилей: `var(--line)`, `var(--muted)`, `var(--surface)`, `var(--ink)`, `var(--bg)` или hex выше (`@theme inline` не отдаёт `--color-*` в рантайм).

Утилиты: `bg-bg`, `bg-surface`, `border-line`, `text-ink`, `text-muted`, `primary/success/danger/warning`, `habit-violet/cyan/pink/amber`, `rounded-card` (16px), `rounded-btn` (12px), `shadow-card`.

## Типографика и отступы

- Шрифт Inter (Google Fonts). H1 24–28 bold, H2 18–20 semibold, Body 14–15, Caption 12–13 secondary.
- Gap между карточками 16px, padding карточки 20px, radius кнопки 12px, высота кнопки h-10.
- Тень карточки: `0 1px 2px rgba(16,24,40,0.06), 0 1px 3px rgba(16,24,40,0.1)`; в тёмной — без тени, только border.

## Базовые компоненты (переиспользовать везде)

Спека §4 + пропсы по коду (src/components/ui/, layout/):

1. `AppLayout` — Sidebar + TopBar/BottomNav + Outlet.
2. `Card` — title/subtitle/action/children/className; surface + border-line + rounded-card + p-5 + shadow-card.
3. `StatCard` — иконка (lucide) в цветном квадрате 40px, label сверху, крупное значение, дельта (+12% зелёным); пропсы icon/label/value/delta?/color?/valueClassName?; на узких карточках container query `@container` + `@[200px]:flex-row` (иконка сверху в 2-колоночной mobile-сетке).
4. `Button` — primary/secondary (outline)/ghost/danger, h-10, rounded-btn. Для компактных icon-кнопок (32px) базовые h-10/px-4 конфликтуют с переопределением — такие кнопки делаются напрямую в ghost-стиле.
5. `Modal` — open/onClose/title/children/footer?; portal в body, Escape + клик по оверлею, блокировка скролла; mobile <640px — bottom-sheet. Для «Добавить транзакцию / привычку / запись».
6. `EmptyState` — icon, title? («Пока пусто»), text, action?.
7. `ChartCard` — обёртка Recharts, фиксированная высота 260px.
8. `SegmentedTabs` — переключатель (спека: День/Неделя/Месяц/Год); generic `<T extends string>`: options {value,label}[], value, onChange, className; активный сегмент bg-primary text-white.
9. `PageHeader` — шапка страницы: title/subtitle?/actions? (ReactNode); h1 2xl/[28px] + подзаголовок text-muted, действия справа на lg.
10. `FormFields` — семейство полей форм (src/components/ui/FormFields.tsx): `FieldLabel` (htmlFor? — label или span), `TextField`/`TextareaField` (label+id+пропсы нативного элемента), `SelectField` (label?/id?/className обёртки+children-options), `SearchInput` (value/onChange(string)/placeholder/aria-label/className, иконка Search слева). Общие классы полей приватны в файле.

Доменные компоненты — по папкам фич: `components/finance/` (TransactionModal, TransactionsTable), `components/habits/` (HabitModal, HabitCheckinButton, HabitTodayItem), `components/journal/` (JournalEntryModal, EntryCard + TagList, MoodButton). Модалки принимают только `onClose`, форму и сохранение (useStore) инкапсулируют; страница рендерит их условно (`{open && <Modal…>}`) — форма сбрасывается при монтировании.

## Навигация, сетки, форматирование

- Desktop (≥1024px): левый Sidebar 260px — лого Momentum, меню Сегодня/Финансы/Привычки/Дневник; внизу Настройки + переключатель темы + карточка пользователя.
- Mobile (<1024px): TopBar (лого + дата + аватар; в коде также кнопка темы) + BottomNav с 4 иконками: Сегодня, Финансы, Привычки, Дневник; safe-area учтена.
- Контент: max-width 1200px, padding 16px mobile / 32px desktop (задан в AppLayout).
- Сетки страниц: `gap-4`, mobile — стопка, desktop — `lg:grid-cols-3` (2+1).
- Даты-ключи — `yyyy-MM-dd` (date-fns `format`); отображение — `d MMM` / `d MMMM` / `d MMMM yyyy` с locale `ru`.
- Суммы — только через `lib/format.ts` (money / moneySigned, ₽, 0 дробей); склонения — `plural`.