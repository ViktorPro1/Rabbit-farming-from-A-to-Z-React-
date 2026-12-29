# Deployment

Цей документ описує варіанти деплою проекту.

## Публікація на Cloudflare Pages

1. Підключіть репозиторій до Cloudflare Pages.
2. Встановіть команди:

- Build command: `npm run build`
- Output directory: `dist`

Налаштування функцій лежать у `wrangler.toml`, самі функції в `functions/`. Історія переїзду: [CLOUDFLARE_MIGRATION.md](./CLOUDFLARE_MIGRATION.md).

## Налаштування змінних оточення

Відкриті значення (`VITE_*`, ціни) задаються в `wrangler.toml` у розділі `[vars]`. Секрети додаються в панелі Cloudflare: Settings → Variables and Secrets. Повний перелік: [ENVIRONMENT.md](../Розробка/ENVIRONMENT.md).

## Рекомендації щодо кешу / CDN

- Правила кешу й заголовки безпеки задані в `public/_headers`.
- Очищуйте кеш при оновленнях, якщо змінюється `service worker`.
- `robots.txt` та `sitemap.xml` вже присутні в `public/`.

## Альтернативні платформи

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Додайте змінні оточення такі самі, як для Cloudflare.

### Static hosting

- Побудуйте проект: `npm run build`
- Завантажте вміст `dist/` на сервер.
- Переконайтеся, що маршрути SPA обробляються сервером коректно (fallback на `index.html`).

<!-- Зміни 2026-12-29: згадки про хостинг Vercel і стару адресу замінено на Cloudflare Pages. Деталі: docs/Деплой/CLOUDFLARE_MIGRATION.md -->
