# Огляд проєкту

> Розділ технічної документації. Короткий огляд проєкту — у [головному README](../../README.md).

## Статистика проєкту

| Показник                 |                           Значення |
| ------------------------ | ---------------------------------: |
| Маршрутна логіка         | 14 груп (16 файлів у `src/routes`) |
| Публічних сторінок       |                                206 |
| React-компонентів        |                                 39 |
| Data-модулів             |                                 31 |
| Unit-тестів              |                                988 |
| Test Suites              |                                 61 |
| E2E сценаріїв            |                                 15 |
| TypeScript               |                                Так |
| PWA                      |                                Так |
| Push-сповіщення          |                                Так |
| Android-застосунок (TWA) |                                Так |
| SEO                      |                                Так |
| Supabase                 |                                Так |

Як рахувалося (станом на 2026-12-07):

- **Публічні сторінки:** кількість URL у `public/sitemap.xml` (він генерується з `src/prerender-routes.ts`).
- **React-компоненти:** файли `.tsx` у `src/components` без тестів (39 файлів у 33 папках). Сторінки в `src/pages` і `src/features` сюди не входять.
- **Data-модулі:** усі `.ts` у `src/data` (31), з них 24 файли груп карток у `src/data/sectionCards/groups`.
- **Unit-тести та Test Suites:** результат `npm test` (`vitest run`): 988 тестів у 61 файлі.
- **E2E сценарії:** кількість викликів `test()` у `e2e/*.spec.ts` (15).

## Технології

### Frontend

- React 19
- TypeScript 5
- React Router 7
- Vite 7

### Backend

- Supabase
- PostgreSQL
- Authentication
- Realtime
- Cloudflare Pages Functions (push-сповіщення, email)
- Nodemailer (Gmail SMTP)
- GitHub Actions (щоденний cron)
- Sentry (error tracking)

### Аналітика та трекінг

- Google Analytics 4
- Google Search Console
- Meta Pixel (Facebook Pixel)

### Оптимізація

- PWA
- TWA (Trusted Web Activity)
- Service Worker
- Web Push / VAPID
- Code Splitting
- React.lazy()
- Lazy Loading
- SEO
- JSON-LD
- Sitemap
- robots.txt
- llms.txt
- llms-full.txt (розширений контекст для ШІ)
- AI-каталог (`sync-ai-catalog.mjs`)
- Prerender

## Структура каталогів

```
src/

├── assets/
├── components/
├── data/
├── features/
├── hooks/
├── lib/
├── pages/
├── routes/
├── seo/
├── services/
├── test/
├── utils/
├── sw.ts
├── App.tsx
├── entry-prerender.tsx
├── main.tsx
└── prerender-routes.ts

api/
├── _tests/                     # Тести серверних функцій
├── _lib/
│   ├── admin-auth.ts           # Перевірка адміністратора
│   ├── auth.ts                 # Авторизація серверних запитів
│   ├── dates.ts
│   ├── email-templates/        # 19 HTML-шаблонів листів
│   ├── email-templates.ts
│   ├── email.ts
│   ├── push.ts
│   └── reminders.ts
├── daily-reminders.ts
├── notify-payment-receipt.ts
├── notify-subscription-activated.ts
├── notify-subscription-cancelled.ts
├── send-email.ts
├── send-feature-announcement.ts
├── send-notification.ts
└── welcome-email.ts
```

Детальний опис файлів і папок — у [STRUCTURE.md](./STRUCTURE.md), маршрутів — у [approutes-map.md](./approutes-map.md).

<!-- Зміни 2026-12-29: згадки про хостинг Vercel і стару адресу замінено на Cloudflare Pages. Деталі: docs/Деплой/CLOUDFLARE_MIGRATION.md -->
