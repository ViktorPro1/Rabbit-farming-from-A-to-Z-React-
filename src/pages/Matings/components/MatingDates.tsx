import type { Mating } from "../types";
import { schemeLabel } from "../utils";
import { getExpectedBirth } from "../../../utils/conception";
import MatingAttemptDates from "./MatingAttemptDates";

interface Props {
  mating: Mating;
  /** Сховати дати, коли вони показані в іншому блоці */
  hideDates?: boolean;
}

/** Дати, клітки і схема злучки (спільний блок для активних і архівних). */
export default function MatingDates({ mating: m, hideDates = false }: Props) {
  // Додано: окріл саме від цієї злучки (без власної дати повторної)
  const birthDate = m.litters?.find(
    (l) => l.birth_date && !l.litter_mating_date,
  )?.birth_date;
  return (
    <div className="mating-dates">
      {!hideDates && (
        <>
          {/* Замінено: один рядок "Злучка" на список з повторними злучками */}
          <MatingAttemptDates
            date={m.mating_date}
            previousDates={m.previous_mating_dates}
            previousDate={m.previous_mating_date}
            birthDate={birthDate}
          />
          {m.control_date && (
            <span>
              🔍 Контроль:{" "}
              <strong>
                {new Date(m.control_date).toLocaleDateString("uk-UA")}
              </strong>
            </span>
          )}
          {m.expected_birth && (
            <span>
              🗓 Очік. окріл:{" "}
              <strong>
                {/* Замінено: m.expected_birth напряму */}
                {new Date(
                  getExpectedBirth(
                    {
                      date: m.mating_date,
                      previousDates: m.previous_mating_dates,
                      previousDate: m.previous_mating_date,
                      birthDate,
                    },
                    m.expected_birth,
                  ),
                ).toLocaleDateString("uk-UA")}
              </strong>
            </span>
          )}
        </>
      )}
      {m.male_cage && (
        <span>
          🏠 Кролик кл.: <strong>{m.male_cage}</strong>
        </span>
      )}
      {m.female_cage && (
        <span>
          🏠 Крольчиха кл.: <strong>{m.female_cage}</strong>
        </span>
      )}
      <span>
        🔁 Схема: <strong>{schemeLabel(m.breeding_scheme)}</strong>
      </span>
    </div>
  );
}
