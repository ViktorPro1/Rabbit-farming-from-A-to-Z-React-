// Додано: розрахунки для нової сторінки кабінету (/cabinet) — стан підписки
// і поголів'я. Файл чистий: нічого не читає з бази й нічого не пише, лише
// рахує з переданих значень. Дані (profiles, кількість голів) підтягує
// окремий хук на наступному кроці. Нічого наявного не змінено.
import type { PlanType, TariffType } from "../Admin/types";

// Ті самі пороги, що в api/_lib/reminders.ts (checkHerdLimit), щоб цифри
// в кабінеті збігалися з листами про ліміт: від 90 голів — "наближаєтесь",
// понад 100 — "перевищено".
export const HERD_TARIFF_LIMIT = 100;
export const HERD_APPROACHING_FROM = 90;

const MS_PER_DAY = 86_400_000;

// ───────────────────────── Підписка ─────────────────────────

export type SubscriptionLevel =
  | "unlimited" // access_until = null, безстроково
  | "ok" // залишилось більше 7 днів
  | "warning" // від 3 до 7 днів
  | "critical" // менше 3 днів
  | "expired" // строк вийшов
  | "unknown"; // дата не розпізнана — нічого не стверджуємо

export interface SubscriptionStatus {
  level: SubscriptionLevel;
  // Скільки повних днів залишилось (завжди округлюємо вгору, тож
  // "залишилось 1 день" ще й в останній день). null — безстроково або невідомо.
  daysLeft: number | null;
  endDate: Date | null;
  // Пробний період — окремий блок на сторінці показується лише для нього
  isTrial: boolean;
}

// Правило "прострочено" збігається з адмінкою (RegisteredUsersSection):
// new Date(access_until) < new Date().
export function getSubscriptionStatus(
  planType: PlanType,
  accessUntil: string | null,
  now: Date = new Date(),
): SubscriptionStatus {
  const isTrial = planType === "trial";

  if (accessUntil === null || accessUntil === "") {
    return { level: "unlimited", daysLeft: null, endDate: null, isTrial };
  }

  const endDate = new Date(accessUntil);
  if (Number.isNaN(endDate.getTime())) {
    return { level: "unknown", daysLeft: null, endDate: null, isTrial };
  }

  if (endDate.getTime() < now.getTime()) {
    return { level: "expired", daysLeft: 0, endDate, isTrial };
  }

  const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / MS_PER_DAY);
  const level: SubscriptionLevel =
    daysLeft > 7 ? "ok" : daysLeft >= 3 ? "warning" : "critical";
  return { level, daysLeft, endDate, isTrial };
}

// Правильна форма слова "день" для українських числівників:
// 1 день, 2-4 дні, 5-20 днів, 21 день, 22 дні ...
export function formatDays(n: number): string {
  const abs = Math.abs(Math.trunc(n));
  const last = abs % 10;
  const lastTwo = abs % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return `${abs} днів`;
  if (last === 1) return `${abs} день`;
  if (last >= 2 && last <= 4) return `${abs} дні`;
  return `${abs} днів`;
}

// ───────────────────────── Поголів'я ─────────────────────────

// Складові підрахунку — те саме правило, що в get_user_herd_counts
// (адмінка) і get_herd_counts_for_cron (лист про ліміт):
//   registry   — активні кролики реєстру
//   fattening  — відгодівля: самці + самки + невідомі (активні записи)
//   quarantine — карантин без прив'язки до кролика реєстру
//   paddocks   — самки у вольєрах без прив'язки до кролика реєстру
export interface HerdParts {
  registry: number;
  fattening: number;
  quarantine: number;
  paddocks: number;
}

function safeCount(n: number): number {
  return Number.isFinite(n) && n > 0 ? Math.trunc(n) : 0;
}

export function totalHerd(parts: HerdParts): number {
  return (
    safeCount(parts.registry) +
    safeCount(parts.fattening) +
    safeCount(parts.quarantine) +
    safeCount(parts.paddocks)
  );
}

export type HerdLevel = "ok" | "approaching" | "over";

// Підказка щодо тарифу: коли поголів'я вже не відповідає обраному тарифу.
export type TariffHint = "switch_to_large" | "could_be_base" | null;

export interface HerdStatus {
  total: number;
  limit: number;
  level: HerdLevel;
  // Скільки голів лишилось до 100 (не менше 0)
  remaining: number;
  // Заповнення шкали до 100 голів, у межах 0..100
  percent: number;
  tariffHint: TariffHint;
}

// tariff = null для засновника та VIP: вони не платять за тарифом,
// тож підказок про тариф для них немає, лишається лише лічильник.
export function getHerdStatus(
  total: number,
  tariff: TariffType | null,
): HerdStatus {
  const herd = safeCount(total);
  const level: HerdLevel =
    herd > HERD_TARIFF_LIMIT
      ? "over"
      : herd >= HERD_APPROACHING_FROM
        ? "approaching"
        : "ok";

  let tariffHint: TariffHint = null;
  if (tariff === "base" && herd > HERD_TARIFF_LIMIT) {
    tariffHint = "switch_to_large";
  } else if (tariff === "large" && herd <= HERD_TARIFF_LIMIT) {
    tariffHint = "could_be_base";
  }

  return {
    total: herd,
    limit: HERD_TARIFF_LIMIT,
    level,
    remaining: Math.max(0, HERD_TARIFF_LIMIT - herd),
    percent: Math.min(100, Math.round((herd / HERD_TARIFF_LIMIT) * 100)),
    tariffHint,
  };
}
