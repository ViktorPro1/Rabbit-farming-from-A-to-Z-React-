import { getConceptionDate } from "../../../utils/conception";
import { getPreviousMatingDates } from "../utils";

interface Props {
  date: string;
  previousDates?: string[] | null;
  previousDate?: string | null;
  /** Додано: дата окролу, якщо він уже записаний */
  birthDate?: string | null;
}

/** Перша злучка і всі повторні під нею, кожна окремим рядком. */
export default function MatingAttemptDates({
  date,
  previousDates,
  previousDate,
  birthDate,
}: Props) {
  const attempts = [
    ...getPreviousMatingDates(date, previousDates, previousDate),
    date,
  ];
  // Додано: напис «не запліднилась» — лише для злучок до тієї, від якої окріл
  const conceptionIndex = attempts
    .map((d) => d.slice(0, 10))
    .indexOf(
      getConceptionDate({ date, previousDates, previousDate, birthDate }),
    );

  return (
    <>
      {attempts.map((attempt, index) => (
        <span key={`${attempt}-${index}`} className="litter-mating-break">
          {index === 0 ? "📅 Злучка:" : "🔁 Повторна злучка:"}{" "}
          <strong>{new Date(attempt).toLocaleDateString("uk-UA")}</strong>
          {/* Додано клас litter-attempt-failed: на мобільному напис під датою */}
          {/* Замінено: index < attempts.length - 1 */}
          {index < conceptionIndex && (
            <span className="litter-weaning-alert litter-attempt-failed">
              {" "}
              не запліднилась
            </span>
          )}
        </span>
      ))}
    </>
  );
}
