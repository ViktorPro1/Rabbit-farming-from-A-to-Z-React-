import { addDaysISO } from "./kyivDate";

// Каренція (період виведення препарату).
// Останнє введення = пізніша з двох дат: кінець курсу за планом
// або остання фактична відмітка "Дав".
// Забій дозволено з наступного дня після того, як минули всі дні каренції.
export function slaughterAllowedFrom(
  startDate: string,
  durationDays: number | null,
  lastGiven: string | null,
  withdrawalDays: number | null | undefined,
): string | null {
  // Строк не вказано або він нульовий: дати обмеження немає
  if (!startDate || !withdrawalDays) return null;
  const courseEnd = addDaysISO(startDate, Math.max(durationDays ?? 1, 1) - 1);
  const given = lastGiven ? lastGiven.slice(0, 10) : "";
  const lastDose = given > courseEnd ? given : courseEnd;
  return addDaysISO(lastDose, withdrawalDays + 1);
}

export interface WithdrawalTreatment {
  id: string;
  cage_number: string;
  drug_name: string;
  date: string;
  duration_days: number | null;
  next_date: string | null;
  repeat_enabled: boolean;
  withdrawal_days: number | null;
}

export interface WithdrawalDose {
  treatment_id: string;
  given_date: string;
}

// Скільки днів після лікування без вказаної каренції ще нагадувати про нього
const UNKNOWN_LOOKBACK_DAYS = 60;

// Попередження перед забоєм: лікування тієї самої клітки, після яких
// на дату забою каренція ще не минула або строк не вказано.
export function getWithdrawalWarnings(
  treatments: WithdrawalTreatment[],
  doses: WithdrawalDose[],
  cageNumber: string,
  slaughterDate: string,
): string[] {
  const normalize = (v: string) => (v || "").trim().toLowerCase();
  const warnings: string[] = [];

  for (const t of treatments) {
    if (normalize(t.cage_number) !== normalize(cageNumber)) continue;
    // Лікування почалось після дати забою або каренції немає
    if (t.date.slice(0, 10) > slaughterDate || t.withdrawal_days === 0) {
      continue;
    }
    const lastGiven =
      doses
        .filter((d) => String(d.treatment_id) === String(t.id))
        .map((d) => d.given_date.slice(0, 10))
        .sort()
        .pop() ?? null;

    if (t.withdrawal_days == null) {
      const courseEnd = addDaysISO(
        t.date,
        Math.max(t.duration_days ?? 1, 1) - 1,
      );
      const last =
        lastGiven && lastGiven > courseEnd ? lastGiven : courseEnd;
      if (addDaysISO(last, UNKNOWN_LOOKBACK_DAYS) >= slaughterDate) {
        warnings.push(`${t.drug_name}: каренцію не вказано`);
      }
      continue;
    }

    if (t.repeat_enabled && t.next_date) {
      warnings.push(
        `${t.drug_name}: лікування ще повторюється, каренція ${t.withdrawal_days} дн.`,
      );
      continue;
    }

    const from = slaughterAllowedFrom(
      t.date,
      t.duration_days,
      lastGiven,
      t.withdrawal_days,
    );
    if (from && slaughterDate < from) {
      const [y, m, d] = from.split("-");
      warnings.push(`${t.drug_name}: забій дозволено з ${d}.${m}.${y}`);
    }
  }
  return warnings;
}
