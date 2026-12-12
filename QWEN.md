# Momentum — контекст проекта для Qwen Code

Momentum — личное приложение «3 в 1»: **финансы**, **привычки**, **дневник**. Один пользователь, без бэкенда: данные в localStorage. Весь UI на русском (`ru-RU`, ₽).
Дизайн и скоуп — в `docs/` (перенесённая спека UI-SPEC.md, исходник удалён): токены и компоненты — [design-system](docs/design-system.md), экраны — [screens](docs/screens.md), модели и IA — [architecture](docs/architecture.md). Все шаги спеки выполнены; прогресс и процесс — [workflow](docs/workflow.md).

## Команды

- `npm run dev` — dev-сервер Vite (порт 5173). Если уже запущен — не запускай второй и не останавливай.
- `npm run build` — `tsc --noEmit && vite build`. **Обязательная проверка после любых изменений кода.** Предупреждение о chunk > 500 kB (Recharts) известно и допустимо.
- `npm run preview` — просмотр production-сборки. Тестов и линтера нет.

## Правила для любой задачи

- Стек: Vite 8 · React 19 · TypeScript strict (типы — через `import type`) · Tailwind v4 · react-router-dom v7 · lucide-react · Recharts 3 · date-fns 4 (locale `ru`) · Redux Toolkit 2 + react-redux 9 (store — `src/store/`, слайсы по папкам).
- Только токены спеки и существующие UI-компоненты (Card/Button/Modal/…); не придумывай новые цвета и сущности.
- Суммы — через `lib/format.ts`; даты-ключи `yyyy-MM-dd`, отображение — date-fns `ru`.
- Комментарии — только для неочевидных ограничений; UI-копирайтинг на русском; валидация — только на границе ввода.

## Документация — читай только когда относится к задаче

- [docs/architecture.md](docs/architecture.md) — карта `src/`, API store, маршруты и IA, модели данных, провайдеры, ключи localStorage, настройки TS. **Когда:** добавляешь/меняешь модули, страницы, маршруты, store.
- [docs/design-system.md](docs/design-system.md) — полная палитра light/dark, типографика, отступы, тени, каталог компонентов с пропсами, навигация и сетки. **Когда:** любая UI-задача (вёрстка, цвета, графики, адаптив).
- [docs/screens.md](docs/screens.md) — концепция и wireframe-ы экранов /today, /finance, /habits, /journal, /settings (состав блоков, модалки, фильтры). **Когда:** меняешь или добавляешь экран/блок/модалку.
