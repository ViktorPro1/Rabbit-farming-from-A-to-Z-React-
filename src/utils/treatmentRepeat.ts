// Логіка повторення лікування (наприклад, йод раз на тиждень).
// Повтор вмикає господар сам; позначку "Дав" теж ставить господар.
// Усі функції чисті: працюють з календарними датами YYYY-MM-DD без часу,
// тому літній/зимовий час на результат не впливає.

import { addDaysISO } from "./kyivDate";

function cutDate(value: string): string {
  // З бази може прийти повний timestamp: беремо лише календарну дату
  return value.slice(0, 10);
}

/**
 * Наступна дата після того, як господар відмітив прийом ("Дав").
 *
 * Рахуємо від ЗАПЛАНОВАНОЇ дати, щоб день тижня не зсувався:
 * планово 20.12, дав 21.12 -> наступний 27.12 (а не 28.12).
 * Якщо прийом відмічено з великим запізненням (запланована дата + інтервал
 * уже минула), рахуємо від дня, коли реально дав, щоб не накопичувати
 * "борг" з кількох прострочених тижнів.
 *
 * Повертає null, якщо повтор завершено (дата після `until`) або інтервал
 * некоректний.
 */
export function nextRepeatDate(
  plannedDate: string,
  givenDate: string,
  everyDays: number,
  until: string | null,
): string | null {
  if (!Number.isFinite(everyDays) || everyDays < 1) return null;
  const given = cutDate(givenDate);
  let next = addDaysISO(cutDate(plannedDate), everyDays);
  if (next <= given) next = addDaysISO(given, everyDays);
  if (until && next > cutDate(until)) return null;
  return next;
}

/**
 * Дата наступного прийому, коли господар знову вмикає повторення для запису,
 * який уже був зупинений. Рахуємо від останнього прийому, але не раніше
 * сьогодні (минуле нагадування не створюємо).
 */
export function resumeRepeatDate(
  lastDate: string,
  everyDays: number,
  today: string,
  until: string | null,
): string | null {
  if (!Number.isFinite(everyDays) || everyDays < 1) return null;
  let next = addDaysISO(cutDate(lastDate), everyDays);
  if (next < today) next = today;
  if (until && next > cutDate(until)) return null;
  return next;
}

/**
 * Майбутні дати повтору ПІСЛЯ `firstNext` (сама `firstNext` не входить),
 * не пізніше `toDate` і `until`. Потрібно календарю.
 * `max` захищає від нескінченного циклу при дрібному інтервалі.
 */
export function repeatOccurrences(
  firstNext: string,
  everyDays: number,
  until: string | null,
  toDate: string,
  max = 200,
): string[] {
  const out: string[] = [];
  if (!Number.isFinite(everyDays) || everyDays < 1) return out;
  const limit = until && cutDate(until) < toDate ? cutDate(until) : toDate;
  let current = cutDate(firstNext);
  for (let i = 0; i < max; i++) {
    current = addDaysISO(current, everyDays);
    if (current > limit) break;
    out.push(current);
  }
  return out;
}

/** "щотижня" для 7 днів, інакше "кожні N дн." */
export function repeatLabel(everyDays: number | null): string {
  if (!everyDays) return "";
  if (everyDays === 7) return "щотижня";
  return `кожні ${everyDays} дн.`;
}

/** "1 раз", "2 рази", "5 разів" */
export function timesLabel(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} раз`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${n} рази`;
  }
  return `${n} разів`;
}
