// Додано: визначення злучки, від якої насправді стався окріл.
// Вагітна кролиця може підпустити самця ще раз, тому повторна злучка сама
// по собі не означає, що попередня була невдалою
import { addDaysISO } from "./kyivDate";
import { daysBetweenISO, getPreviousMatingDates } from "../pages/Matings/utils";

const MIN_PREGNANCY_DAYS = 28;
const MAX_PREGNANCY_DAYS = 35;
const EXPECTED_PREGNANCY_DAYS = 31;

export interface MatingAttempts {
  date?: string | null;
  previousDates?: string[] | null;
  previousDate?: string | null;
  birthDate?: string | null;
}

/**
 * Якщо від останньої злучки до окролу замало днів, а від ранішої термін
 * вагітності сходиться, повертає ранішу. В усіх інших випадках — останню.
 */
export function getConceptionDate({
  date,
  previousDates,
  previousDate,
  birthDate,
}: MatingAttempts): string {
  const current = date?.slice(0, 10) || "";
  const birth = birthDate?.slice(0, 10);
  if (!current || !birth) return current;
  if (daysBetweenISO(current, birth) >= MIN_PREGNANCY_DAYS) return current;

  const earlier = getPreviousMatingDates(date, previousDates, previousDate)
    .reverse()
    .find((d) => {
      const days = daysBetweenISO(d, birth);
      return days >= MIN_PREGNANCY_DAYS && days <= MAX_PREGNANCY_DAYS;
    });
  return earlier || current;
}

/** Очікуваний окріл: записаний, або перерахований від ранішої злучки. */
export function getExpectedBirth(
  attempts: MatingAttempts,
  storedExpected?: string | null,
): string {
  const conception = getConceptionDate(attempts);
  return conception && conception !== attempts.date?.slice(0, 10)
    ? addDaysISO(conception, EXPECTED_PREGNANCY_DAYS)
    : storedExpected || "";
}
