import type { Litter, MatingActions } from "../types";
import { canMarkRemating } from "../utils";
import { getExpectedBirth } from "../../../utils/conception";
import MatingAttemptDates from "./MatingAttemptDates";
import { NestboxPrepareRow } from "./NestboxRows";

interface Props {
  litter: Litter;
  hasBirth: boolean;
  actions: MatingActions;
}

/** Дати злучки окролу, контрольна, повторна злучка і маточник (активний окріл). */
export default function LitterMatingInfo({
  litter: l,
  hasBirth,
  actions,
}: Props) {
  if (
    !l.litter_mating_date &&
    !l.litter_control_date &&
    !l.litter_expected_birth
  )
    return null;

  return (
    <div className="litter-mating-info">
      {/* Замінено: окремі рядки "Злучка" і "Попередня спроба" (лише одна дата)
          на список усіх злучок по порядку */}
      {l.litter_mating_date && (
        <MatingAttemptDates
          date={l.litter_mating_date}
          previousDates={l.previous_mating_dates}
          previousDate={l.previous_mating_date}
          birthDate={l.birth_date}
        />
      )}
      {l.litter_control_date && (
        <div className="litter-mating-row">
          <span>
            🔍 Контрольна:{" "}
            <strong>
              {new Date(l.litter_control_date).toLocaleDateString("uk-UA")}
            </strong>
          </span>
          {!hasBirth &&
            l.litter_mating_date &&
            canMarkRemating(l.litter_control_date) && (
              <button
                className="nestbox-done-btn"
                onClick={() => actions.remating(l)}
                title="Кролиця підпустила самця під час контрольної — оновити дати"
              >
                🔁 Покрилась повторно
              </button>
            )}
        </div>
      )}

      {/* АВТОМАТИЧНЕ НАГАДУВАННЯ ПРО РОДІЛКУ — лише поки немає окролу */}
      {!hasBirth && l.litter_mating_date && (
        <NestboxPrepareRow
          litter={l}
          onPrepared={() => actions.markNestboxPrepared(l.id)}
        />
      )}

      {/* Якщо маточник вже стоїть (навіть після окролу) — просто показати дату */}
      {hasBirth && l.nestbox_date && (
        <span>
          ✅ Маточник:{" "}
          <strong>
            {new Date(l.nestbox_date).toLocaleDateString("uk-UA")}
          </strong>
        </span>
      )}

      {l.litter_expected_birth && (
        <span className="litter-mating-break">
          🗓 Очік. окріл:{" "}
          <strong>
            {/* Замінено: l.litter_expected_birth напряму */}
              {new Date(
                getExpectedBirth(
                  {
                    date: l.litter_mating_date,
                    previousDates: l.previous_mating_dates,
                    previousDate: l.previous_mating_date,
                    birthDate: l.birth_date,
                  },
                  l.litter_expected_birth,
                ),
              ).toLocaleDateString("uk-UA")}
          </strong>
        </span>
      )}
    </div>
  );
}
