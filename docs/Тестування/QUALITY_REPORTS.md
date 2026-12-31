# Звіти якості

> Розділ технічної документації. Короткий огляд проєкту — у [головному README](../../README.md).

## Lighthouse

<img src="../images/lighthouse.webp" alt="Lighthouse Report" width="700">

**Оцінка продуктивності:**

| Метрика        | Значення |
| -------------- | -------: |
| Performance    |      100 |
| Accessibility  |       96 |
| Best Practices |       92 |
| SEO            |      100 |

## GTmetrix

Результати останнього аналізу продуктивності.

<p align="center">
  <img src="../images/gtmetrix.webp" alt="GTmetrix Report" width="700">
</p>

- Grade: **A**
- Performance: **87%**
- Structure: **96%**
- LCP: **1.1 s**
- TBT: **127 ms**
- CLS: **0**

## Security Report

Перевірка HTTP-заголовків безпеки.

<p align="center">
  <img src="../images/security-report.webp" alt="Security Report" width="700">
</p>

- Rating: **A**
- Content-Security-Policy
- Strict-Transport-Security
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy

## Автоматичні перевірки

Проєкт проходить автоматичні перевірки:

- ESLint
- TypeScript
- Unit Tests
- Coverage
- Playwright E2E
- Production Build
- GitHub Actions CI

## Покриття тестами

| Метрика    | Покриття |
| ---------- | -------: |
| Statements |   64.24% |
| Branches   |   53.13% |
| Functions  |   56.48% |
| Lines      |   65.24% |

Звіт за станом на 31.12.2026: 1132 unit-тести у 73 файлах. Докладніше про запуск і перегляд звіту — у [COVERAGE.md](./COVERAGE.md).

## Безпека

Реалізовано:

- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Referrer Policy
- Permissions Policy
- Cookie Consent
- Захищене підключення до Supabase
- HTTPS
- Digital Asset Links (для TWA)

Правила роботи з секретами й доступом — у [SECURITY.md](../Розробка/SECURITY.md).

<!-- Зміни 2026-12-31: документацію звірено з кодом (цифри, переліки файлів і маршрутів) або додано правило про слово «радянський». -->
