// Додано: підписи для сторінки кабінету. Типи плану й тарифу — ті самі,
// що в адмінці (src/pages/Admin/types.ts).
import type { PlanType, TariffType } from "../Admin/types";
import type { SubscriptionLevel } from "./cabinetStatus";

export const PLAN_LABELS: Record<PlanType, string> = {
  trial: "Пробний період",
  paid: "Платна підписка",
  founder: "Засновник",
  vip: "VIP",
};

// Підпис статусу підписки у чипі
export const LEVEL_CHIP: Record<SubscriptionLevel, string> = {
  unlimited: "Безстроково",
  ok: "Діє",
  warning: "Скоро завершиться",
  critical: "Завершується",
  expired: "Завершено",
  unknown: "Дата невідома",
};

export const TARIFF_LABELS: Record<
  TariffType,
  { title: string; limit: string }
> = {
  base: { title: "Базовий тариф", limit: "до 100 голів" },
  large: { title: "Тариф для більшого поголів'я", limit: "понад 100 голів" },
};

// Контакти взято з AccessGuard (екран "Термін доступу закінчився"),
// щоб на сторінці кабінету були ті самі, а не нові.
export const CONTACT_EMAIL = "rabbit.farming.ua@gmail.com";
export const CONTACT_TELEGRAM = "https://t.me/Dima_freelancer_recruiting_pit";

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString("uk-UA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
