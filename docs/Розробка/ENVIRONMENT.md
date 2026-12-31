# Environment Setup

Цей документ описує налаштування середовища для розробки та деплою проєкту.

## Локальна розробка

### Встановлення

```bash
npm install
```

### Запуск розробницького сервера

```bash
npm run dev
```

### Доступ

Відкрий `http://localhost:5173` у браузері.

## Змінні оточення

Проєкт використовує Supabase для автентифікації та збереження даних. У локальному середовищі потрібно додати файл `.env` або `.env.local` з такими змінними:

```env
VITE_SUPABASE_URL=https://your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Пояснення

- `VITE_SUPABASE_URL` — URL вашого Supabase проекту.
- `VITE_SUPABASE_ANON_KEY` — публічний анонімний ключ для клієнта.

> Зберігай секрети поза репозиторієм. Не додавай `.env*` до git.

### Клієнтські змінні (префікс `VITE_`)

Потрапляють у браузерний код, тому не повинні містити секретів.

| Змінна                   | Де використовується                                  | Призначення                                |
| ------------------------ | ---------------------------------------------------- | ------------------------------------------ |
| `VITE_SUPABASE_URL`      | `src/`, `api/` (на сервері теж)                      | URL проєкту Supabase                       |
| `VITE_SUPABASE_ANON_KEY` | `src/`                                               | Публічний анонімний ключ Supabase          |
| `VITE_VAPID_PUBLIC_KEY`  | `src/utils/pushNotifications.ts`, `api/_lib/push.ts` | Публічний VAPID-ключ для push-сповіщень    |
| `VITE_SENTRY_DSN`        | `src/main.tsx`                                       | DSN проєкту Sentry для моніторингу помилок |

### Серверні змінні (лише на сервері, у браузер не потрапляють)

Потрібні для serverless-функцій у `api/`. Секрети задаються в панелі Cloudflare Pages (Settings → Variables and Secrets), а не в `.env` з префіксом `VITE_`.

| Змінна                      | Де використовується                                     | Призначення                                                                                           |
| --------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `SUPABASE_SERVICE_ROLE_KEY` | `api/_lib/push.ts`                                      | Service-role ключ Supabase. Тільки на сервері, ніколи з префіксом `VITE_`                             |
| `VAPID_PRIVATE_KEY`         | `api/_lib/push.ts`                                      | Приватний VAPID-ключ (пара до `VITE_VAPID_PUBLIC_KEY`)                                                |
| `VAPID_SUBJECT`             | `api/_lib/push.ts`                                      | Контакт власника для VAPID (зазвичай `mailto:...`)                                                    |
| `PUSH_SEND_SECRET`          | `api/send-notification.ts`, `api/daily-reminders.ts`    | Секрет у заголовку `x-push-secret`. Той самий секрет задається в GitHub Actions для `daily-reminders` |
| `SEND_EMAIL_SECRET`         | `api/send-email.ts`, `api/send-feature-announcement.ts` | Секрет у заголовку `x-send-secret` для розсилок і ручних скриптів                                     |
| `SUPABASE_WEBHOOK_SECRET`   | `api/welcome-email.ts`                                  | Секрет вебхука Supabase у заголовку `x-webhook-secret`                                                |
| `GMAIL_USER`                | `api/_lib/email.ts`                                     | Адреса відправника листів                                                                             |
| `GMAIL_APP_PASSWORD`        | `api/_lib/email.ts`                                     | App Password Gmail-акаунта (не звичайний пароль)                                                      |
| `SUBSCRIPTION_PRICE`        | `api/notify-payment-receipt.ts`                         | Сума в квитанції для базового тарифу                                                                  |
| `SUBSCRIPTION_PRICE_LARGE`  | `api/notify-payment-receipt.ts`                         | Сума в квитанції для тарифу `large`. Якщо не задано, у листі буде текст «уточнюйте у адміністратора»  |
| `CF_API_TOKEN` | `functions/api/deploy-stats.ts` | Токен Cloudflare (Pages: Read) для вкладки «Деплої» в адмінці |
| `CF_ACCOUNT_ID` | `functions/api/deploy-stats.ts` | ID акаунта Cloudflare |

Докладніше про листи — у [EMAIL_SYSTEM.md](./EMAIL_SYSTEM.md), про push — у [PUSH_NOTIFICATIONS.md](../Можливості/PUSH_NOTIFICATIONS.md).

### Необов'язкові змінні для допоміжних скриптів

Використовуються лише під час ручного запуску скриптів із `scripts/`, мають значення за замовчуванням.

| Змінна           | Скрипт                         | Призначення                                                                  |
| ---------------- | ------------------------------ | ---------------------------------------------------------------------------- |
| `SITEMAP_URL`    | `scripts/verify-sitemap.mjs`   | Адреса sitemap для перевірки (за замовчуванням береться зі скрипта)          |
| `SEND_EMAIL_URL` | `scripts/test-send-email.mjs`  | Адреса `/api/send-email` (за замовчуванням production-адреса)                |
| `ANNOUNCE_URL`   | `scripts/announce-feature.mjs` | Адреса `/api/send-feature-announcement` (за замовчуванням production-адреса) |

Для цих двох скриптів також потрібен `SEND_EMAIL_SECRET`.

## Деплой на Cloudflare Pages

Клієнтські змінні (`VITE_*`) і ціни задані в `wrangler.toml`, секрети зі списку вище додаються в панелі Cloudflare.

### Секрети GitHub Actions

| Секрет                                        | Де використовується     |
| --------------------------------------------- | ----------------------- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | `ci.yml` (збірка і E2E) |
| `PUSH_SEND_SECRET`                            | `daily-reminders.yml`   |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`           | `keep-alive.yml`        |

### Рекомендувані параметри

- Build command: `npm run build`
- Output directory: `dist`

## Важливі файли

- `vite.config.ts` — конфігурація Vite
- `package.json` — скрипти та залежності
- `tsconfig.json` — налаштування TypeScript
- `eslint.config.js` — правила ESLint

## Безпека

- Не зберігай приватні ключі у git.
- Використовуй `VITE_` префікс тільки для тих змінних, які потрібні у фронтенді.
- Якщо додаєш бекенд-секрети, зберігай їх у серверних змінних оточення.

<!-- Зміни 2026-12-29: згадки про хостинг Vercel і стару адресу замінено на Cloudflare Pages. Деталі: docs/Деплой/CLOUDFLARE_MIGRATION.md -->

<!-- Зміни 2026-12-31: документацію звірено з кодом (цифри, переліки файлів і маршрутів) або додано правило про слово «радянський». -->
