# 📚 Study Planner

> Веб-приложение для планирования учёбы: все задания, дедлайны и прогресс — в одном месте.
> Данные хранятся в облачной базе **Supabase** и доступны с любого устройства.

[![Сайт](https://img.shields.io/badge/🌐_Открыть_сайт-study--planner--six--theta.vercel.app-2f6f4e?style=for-the-badge)](https://study-planner-six-theta.vercel.app)
[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ecf8e?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Hosting-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)

**🔗 Работающий сайт:** <https://study-planner-six-theta.vercel.app>

---

## ✨ О проекте

**Study Planner** — планировщик учебных заданий для студентов. Помогает не забывать
о дедлайнах, следить за прогрессом и держать все учебные задачи в одном месте.

Интерфейс оформлен в стиле **Soft Academia**: тёплый бумажный фон, шалфейные
и терракотовые акценты, антиква Lora в заголовках и спокойный дизайн без лишнего шума.

## 🧩 Возможности

- добавление заданий с названием, предметом, описанием и датой сдачи;
- редактирование и удаление заданий (удаление — с подтверждением);
- отметка заданий выполненными и возврат их в работу;
- группировка предстоящих заданий по срочности:
  «Просроченные», «Сегодня», «Завтра», «На этой неделе», «Позже»;
- отдельный список выполненных заданий;
- статистика: всего, выполнено, активно, просрочено, прогресс в процентах;
- поиск по названию, предмету и описанию, фильтр по предмету и сортировка;
- хранение данных в **Supabase** и синхронизация между устройствами;
- адаптивная вёрстка для компьютера, планшета и телефона.

## 🛠 Технологии

| Технология | Роль в проекте |
| --- | --- |
| [React 19](https://react.dev/) | пользовательский интерфейс и состояние приложения |
| [Vite 6](https://vite.dev/) | сборка, dev-сервер и hot reload |
| [Supabase](https://supabase.com/) | база данных PostgreSQL, REST API и права доступа (RLS) |
| [Vercel](https://vercel.com/) | бесплатный хостинг и автоматический деплой из GitHub |
| [Lucide](https://lucide.dev/) | иконки интерфейса |

## 🚀 Запуск локально

Понадобится [Node.js](https://nodejs.org/) версии 20 или новее (рекомендуется LTS).

```bash
# 1. Установить зависимости
npm install

# 2. Запустить dev-сервер
npm run dev
```

Откройте адрес, который покажет Vite:

```text
http://localhost:5173
```

Чтобы остановить сервер, нажмите `Ctrl + C` в терминале.

> **Windows:** если PowerShell пишет, что выполнение скриптов отключено,
> используйте `npm.cmd install` и `npm.cmd run dev`. Также можно просто
> дважды щёлкнуть файл `start.cmd` — он сам установит зависимости и запустит приложение.

## 🔐 Переменные окружения

Для работы приложения **обязательно** нужны две переменные:

| Переменная | Значение |
| --- | --- |
| `VITE_SUPABASE_URL` | адрес проекта Supabase, например `https://ваш-проект.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | публичный anon-ключ проекта (Project Settings → API) |

Создайте в корне проекта файл `.env.local` (он не попадает в Git):

```env
VITE_SUPABASE_URL=https://ваш-проект.supabase.co
VITE_SUPABASE_ANON_KEY=ваш-anon-ключ
```

Шаблон с описанием полей лежит в [`.env.example`](.env.example). После изменения
переменных перезапустите `npm run dev`.

> Anon-ключ предназначен для браузера и не является серверным секретом.
> Доступ к данным ограничивается политиками RLS в базе.

## 🗄 Настройка базы данных

1. Создайте бесплатный проект на [supabase.com](https://supabase.com/).
2. Откройте **SQL Editor → New query** и выполните скрипт
   [`supabase/setup.sql`](supabase/setup.sql) — он создаст таблицу `tasks`,
   настроит доступ и политики безопасности.
3. Если таблица уже существует и приложение пишет
   `permission denied for table tasks`, выполните
   [`supabase/fix-anon-access.sql`](supabase/fix-anon-access.sql) — скрипт только
   выдаёт права роли `anon` и не меняет данные.

Проверить данные можно в **Table Editor → tasks**.

| Поле | Назначение |
| --- | --- |
| `id` | идентификатор, назначается базой автоматически |
| `title` | название задания |
| `subject` | предмет |
| `description` | описание |
| `due_date` | срок сдачи |
| `status` | `pending` или `completed` |
| `created_at` | дата создания записи |

### Перенос старых заданий

Если в браузере остались задания из прежней версии на `localStorage`, при первом
запуске они автоматически перенесутся в Supabase — но только если таблица `tasks`
пока пуста. Старая копия в браузере не удаляется и остаётся резервной.

## 📦 Сборка и деплой

```bash
# Сборка оптимизированной версии в папку dist
npm run build

# Локальный просмотр собранной версии
npm run preview
```

**Vercel** собирает проект автоматически при каждом push в `main`. В настройках
проекта на Vercel должны быть добавлены те же переменные окружения:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Build Command: `npm run build` · Output Directory: `dist`.

## 📁 Структура проекта

```text
StudyPlanner/
├── public/
│   └── favicon.svg           # иконка сайта
├── src/
│   ├── components/
│   │   ├── ConfirmDialog.jsx # окно подтверждения удаления
│   │   ├── DataState.jsx     # загрузка и ошибки подключения
│   │   ├── EmptyState.jsx    # пустые состояния списков
│   │   ├── Sidebar.jsx       # меню, счётчики и прогресс
│   │   ├── StatsCards.jsx    # карточки статистики
│   │   ├── TaskCard.jsx      # карточка одного задания
│   │   ├── TaskList.jsx      # список и группировка заданий
│   │   ├── TaskModal.jsx     # форма добавления и редактирования
│   │   ├── Toast.jsx         # всплывающие уведомления
│   │   ├── Toolbar.jsx       # поиск, фильтры и сортировка
│   │   └── Topbar.jsx        # заголовок раздела
│   ├── hooks/
│   │   └── useTasks.js       # состояние заданий и запросы к базе
│   ├── services/
│   │   └── tasksApi.js       # CRUD-операции с таблицей tasks
│   ├── styles/
│   │   └── index.css         # все стили и адаптивность
│   ├── utils/
│   │   ├── date.js           # работа с датами и сроками
│   │   └── subject.js        # цвета для предметов
│   ├── App.jsx               # главный компонент и логика интерфейса
│   ├── constants.js          # общие настройки и тексты
│   ├── main.jsx              # точка входа React
│   └── supabaseClient.js     # клиент Supabase
├── supabase/
│   ├── setup.sql             # таблица tasks, доступы и RLS
│   └── fix-anon-access.sql   # только права anon для готовой таблицы
├── .env.example              # пример переменных окружения
├── index.html
├── package.json
├── start.cmd                 # запуск в Windows двойным щелчком
├── vite.config.js
└── README.md
```

## 📜 Полезные команды

| Команда | Что делает |
| --- | --- |
| `npm run dev` | запускает приложение для разработки |
| `npm run build` | собирает оптимизированную версию в `dist` |
| `npm run preview` | показывает собранную версию локально |

## ☁️ Бесплатный стек

Все используемые сервисы бесплатны: **Supabase** (база данных) и **Vercel**
(хостинг). Платёжные данные и платные подписки не требуются.
