import { getPreviousMatingDates } from "../utils";

interface Props {
  date: string;
  previousDates?: string[] | null;
  previousDate?: string | null;
}

/** Перша злучка і всі повторні під нею, кожна окремим рядком. */
export default function MatingAttemptDates({
  date,
  previousDates,
  previousDate,
}: Props) {
  const attempts = [
    ...getPreviousMatingDates(date, previousDates, previousDate),
    date,
  ];

  return (
    <>
      {attempts.map((attempt, index) => (
        <span key={`${attempt}-${index}`} className="litter-mating-break">
          {index === 0 ? "📅 Злучка:" : "🔁 Повторна злучка:"}{" "}
          <strong>{new Date(attempt).toLocaleDateString("uk-UA")}</strong>
          {/* Додано клас litter-attempt-failed: на мобільному напис під датою */}
          {index < attempts.length - 1 && (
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
