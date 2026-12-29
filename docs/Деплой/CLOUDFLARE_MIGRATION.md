# Переїзд з Vercel на Cloudflare Pages

Дата: 26–29 грудня 2026 року.

| | Адреса |
| --- | --- |
| Була | https://rabbit-farming-from-a-to-z-react.vercel.app |
| Стала | https://krolivnytstvo-ua.pages.dev |

## Причина

Безкоштовний план Vercel не дозволяє комерційне використання, а кабінет обліку платний. Вимога до переїзду: на новому хостингу все працює так, як раніше.

## 1. Сайт на Cloudflare Pages

- Створено проєкт Pages, підключений до GitHub-репозиторію. Кожен push у `main` деплоїться сам.
- Збірка: `npm run build`, каталог результату: `dist`.
- Додано `wrangler.toml`: дата сумісності `2026-12-26`, прапорці `nodejs_compat` і `nodejs_compat_populate_process_env`. Без цього файлу збірка функцій падала.
- Відкриті змінні (`VITE_*`, ціни тарифів) лежать у `wrangler.toml`, секрети лише в панелі Cloudflare (Settings → Variables and Secrets).
- Заголовки безпеки перенесено з `vercel.json` у `public/_headers`.

## 2. Серверні функції

- Обробники в `api/` не переписувались. Для Cloudflare додано папку `functions/api/` з 9 короткими перехідниками.
- `functions/_lib/vercel.ts` переводить запит Cloudflare у формат обробника Vercel.
- `functions/_lib/mail-setup.ts` підключає HTML-шаблони листів.

## 3. Листи

- Проблема: з'єднання з Gmail через `node:tls` зависало, функція відповідала помилкою 1101 або таймаутом.
- Рішення: власна відправка по SMTP через `cloudflare:sockets` (`functions/_lib/mailer.ts`).
- Перевірено: вітальний лист після реєстрації приходить.

## 4. Push-сповіщення

- Проблема: бібліотека `web-push` падала з помилкою `crypto.createECDH is not implemented yet`, тому не доходило жодне сповіщення.
- Рішення: шифрування і підпис VAPID на WebCrypto (`functions/_lib/push-setup.ts`).
- Перевірено: тестова розсилка дійшла на 4 підписки з 4.

## 5. Зовнішні сервіси

- Supabase: вебхук вітального листа веде на `/api/welcome-email` нової адреси; у Redirect URLs додано `/reset-password` нової адреси.
- Supabase Site URL має бути `https://krolivnytstvo-ua.pages.dev` (було `http://localhost:3000`). Перевірити в Authentication → URL Configuration.
- GitHub Actions: `daily-reminders.yml` звертається до нової адреси.
- GitHub Actions: `indexnow.yml` запускається після push у `main` (з паузою 5 хвилин), а не за сигналом Vercel.
- Google Search Console: додано ресурс нової адреси. Живий тест підтвердив, що Google має доступ до `sitemap.xml`. Статус у розділі Sitemap перевірити пізніше.

## 6. Адреса в матеріалах і формах

- Картинки сертифікатів (1, 3, 6 місяців): новий QR-код.
- Візитка: новий QR-код і новий напис адреси.
- Форма зворотного зв'язку: у CSP (`public/_headers`) додано `script.google.com` і `script.googleusercontent.com`.

## 7. Android-застосунок

- У `twa-manifest.json` замінено адресу, виконано `bubblewrap update` і `bubblewrap build`, версія 2.
- Ключ підпису той самий, `packageId` не змінювався (слово `vercel` у ньому є лише внутрішнім ім'ям).
- Новий APK лежить у `public/krolivnytstvo.apk`. Перевірено: відкривається без адресного рядка.
- Ключ `android.keystore` і паролі зберігати окремо, не в репозиторії.

## 8. Стара адреса

У `vercel.json` додано постійне перенаправлення всіх сторінок на нову адресу (крім файлу підтвердження Google). Проєкт на Vercel видаляти не можна, поки перенаправлення потрібне.

## 9. Тести

Додано 16 тестів у `functions/_lib/` (шифрування push, перехідник запитів, відправка листів, шаблони).

## Що залишилось

- Окремі лендінги порід і статей досі на `*.vercel.app`. Це інші проєкти.
- Перевірити Supabase Site URL і статус sitemap.
- Sentry: переконатися, що `VITE_SENTRY_DSN` задано в Cloudflare. У `wrangler.toml` його немає, а без нього помилки сайту не надсилаються в Sentry.

## Якщо щось не працює

- Логи функцій наживо: `npx wrangler pages deployment tail --project-name krolivnytstvo-ua`.
- Помилка збірки: перевірити, чи на місці `wrangler.toml`.
- Зовнішній сервіс блокується в браузері: перевірити CSP у `public/_headers`.
