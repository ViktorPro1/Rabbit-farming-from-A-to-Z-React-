import { useMemo, useState } from "react";
import { toYmd, type FeedMode, type FeedRawData } from "../../feedCalc";
import {
  computeFeedCycles,
  MIN_RELIABLE_DAYS,
  type FeedCycle,
} from "../../feedCycles";
import "./FeedCyclesView.css";

interface Props {
  raw: FeedRawData;
}

// Зміна менша за цей відсоток вважається звичайним коливанням і не підсвічується
const NOTABLE_DELTA_PCT = 15;

// Скільки завершених замісів показувати одразу (поруч із тим, що триває).
// Усі старіші ховаються в акордеон "Попередні заміси".
const VISIBLE_COMPLETED = 1;

const modeOptions: { value: FeedMode; label: string }[] = [
  { value: "breeding", label: "Племінне стадо" },
  { value: "fattening", label: "Відгодівля" },
];

// Тексти, які відрізняються для племінного і відгодівлі
const MODE_TEXT: Record<
  FeedMode,
  { summaryLabel: string; empty: string; note: string }
> = {
  breeding: {
    summaryLabel: "Ваша норма",
    empty: "Ще немає записів про заміси для племінного стада.",
    note: "Голів рахуємо разом: дорослі племінні з реєстру і молодняк у маточнику від 21 доби життя до відлучення (живі за записом окролу). Молодняк їсть менше за дорослого, тому це середня цифра на всіх, а не норма для одного кролика. Конверсія племінного це кг корму на одне відлучене кроленя: відлучені рахуються за датою відлучення в окролі, а корм на вагітність і годування припадає на попередні заміси, тому в окремому замісі цифра коливається. Надійне порівняння дає середнє за кілька замісів.",
  },
  fattening: {
    summaryLabel: "Середня витрата",
    empty: "Ще немає записів про заміси для відгодівлі.",
    note: "Голів рахуємо за картками відгодівлі до дня забою. Із ростом кроленят витрата на голову природно зростає, тому коректніше порівнювати заміси, що припадають на близький вік тварин. Конверсія рахується за зважуваннями і показується, лише коли вони покривають щонайменше половину замісу. Для збалансованого корму орієнтир близько 3 кг корму на 1 кг приросту, на зерновій суміші зазвичай трохи гірше.",
  },
};

function fmt(n: number | null, digits = 1): string {
  if (n === null || !Number.isFinite(n)) return "—";
  return n.toLocaleString("uk-UA", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

// "2026-11-01" -> "01.11.2026"
function fmtDate(ymd: string): string {
  const [y, m, d] = ymd.split("-");
  return `${d}.${m}.${y}`;
}

function DeltaBadge({ value }: { value: number }) {
  const notable = Math.abs(value) >= NOTABLE_DELTA_PCT;
  const arrow = value > 0 ? "↑" : value < 0 ? "↓" : "→";
  const sign = value > 0 ? "+" : "";
  return (
    <span
      className={`fcv-delta ${notable ? "fcv-delta-notable" : ""}`}
      title="Зміна відносно попереднього заміса"
    >
      {arrow} {sign}
      {fmt(value, 0)}%
    </span>
  );
}

function CycleCard({
  cycle,
  maxG,
  mode,
}: {
  cycle: FeedCycle;
  maxG: number;
  mode: FeedMode;
}) {
  const barWidth =
    cycle.gPerHeadDay !== null && maxG > 0
      ? Math.max(4, (cycle.gPerHeadDay / maxG) * 100)
      : 0;

  return (
    <div className={`fcv-card ${cycle.ongoing ? "fcv-card-ongoing" : ""}`}>
      <div className="fcv-card-top">
        <div className="fcv-dates">
          <span className="fcv-dates-main">
            {fmtDate(cycle.start)}
            {cycle.end ? ` – ${fmtDate(cycle.end)}` : ""}
          </span>
          <span className="fcv-dates-sub">
            {cycle.days} діб{cycle.ongoing ? " · триває" : ""}
          </span>
        </div>
        <div className="fcv-kg">{fmt(cycle.kg)} кг</div>
      </div>

      {cycle.ongoing ? (
        <p className="fcv-hint">
          Заміс ще використовується. Показники з'являться, коли буде записано
          наступний заміс.
        </p>
      ) : (
        <>
          <div className="fcv-main">
            <span className="fcv-main-value">{fmt(cycle.gPerHeadDay, 0)}</span>
            <span className="fcv-main-unit">г на голову за добу</span>
            {cycle.deltaPct !== null && <DeltaBadge value={cycle.deltaPct} />}
          </div>

          {barWidth > 0 && (
            <div className="fcv-bar" aria-hidden="true">
              <div className="fcv-bar-fill" style={{ width: `${barWidth}%` }} />
            </div>
          )}

          <div className="fcv-rows">
            {mode === "breeding" ? (
              <>
                <div className="fcv-row">
                  <span className="fcv-row-label">Дорослих (в середньому)</span>
                  <span className="fcv-row-value">
                    {fmt(cycle.avgAdults, 1)}
                  </span>
                </div>
                <div className="fcv-row">
                  <span className="fcv-row-label">
                    Молодняк у маточнику (від 21 доби)
                  </span>
                  <span className="fcv-row-value">{fmt(cycle.avgKits, 1)}</span>
                </div>
              </>
            ) : (
              <div className="fcv-row">
                <span className="fcv-row-label">Голів (в середньому)</span>
                <span className="fcv-row-value">{fmt(cycle.avgHeads, 1)}</span>
              </div>
            )}
            <div className="fcv-row">
              <span className="fcv-row-label">Кг корму на голову</span>
              <span className="fcv-row-value">{fmt(cycle.kgPerHead)}</span>
            </div>
            {mode === "breeding" && (
              <>
                <div className="fcv-row">
                  <span className="fcv-row-label">Відлучено кроленят</span>
                  <span className="fcv-row-value">
                    {fmt(cycle.weanedKits, 0)}
                  </span>
                </div>
                <div className="fcv-row">
                  <span className="fcv-row-label">
                    Кг корму на 1 відлучене кроленя
                  </span>
                  <span className="fcv-row-value fcv-row-accent">
                    {fmt(cycle.kgPerWeaned)}
                  </span>
                </div>
              </>
            )}
            {mode === "fattening" && (
              <>
                <div className="fcv-row">
                  <span className="fcv-row-label">Приріст за зважуваннями</span>
                  <span className="fcv-row-value">
                    {cycle.gainKg === null ? "—" : `${fmt(cycle.gainKg)} кг`}
                  </span>
                </div>
                <div className="fcv-row">
                  <span className="fcv-row-label">
                    Кг корму на 1 кг приросту
                  </span>
                  <span className="fcv-row-value fcv-row-accent">
                    {fmt(cycle.fcr)}
                  </span>
                </div>
              </>
            )}
          </div>

          {mode === "breeding" &&
            cycle.reliable &&
            cycle.kgPerWeaned === null && (
              <p className="fcv-hint">
                У цьому замісі не було відлучень: конверсію не розраховано. Корм
                на приплід цього заміса врахується в наступних.
              </p>
            )}
          {mode === "fattening" && cycle.reliable && cycle.fcr === null && (
            <p className="fcv-hint">
              {cycle.coveragePct === null || cycle.coveragePct === 0
                ? "Конверсію не розраховано: за цей період немає двох зважувань тієї самої клітки."
                : `Конверсію не розраховано: зважування покривають лише ${fmt(cycle.coveragePct, 0)}% замісу або приріст не додатний.`}
            </p>
          )}
          {mode === "fattening" &&
            cycle.fcr !== null &&
            cycle.coveragePct !== null &&
            cycle.coveragePct < 95 && (
              <p className="fcv-hint">
                Зважування покривають {fmt(cycle.coveragePct, 0)}% замісу,
                конверсію пораховано по цій частині.
              </p>
            )}

          {!cycle.reliable && (
            <p className="fcv-hint">
              {cycle.days < MIN_RELIABLE_DAYS
                ? "Дуже короткий інтервал між замісами: у порівняння й середнє не входить."
                : "Немає даних про кількість голів: показники не розраховано."}
            </p>
          )}
        </>
      )}
    </div>
  );
}

// Список замісів одного типу: свіжі одразу, старіші в акордеоні.
// Окремий компонент, щоб при перемиканні типу акордеон закривався сам
// (використовується з key={mode}).
function CyclesList({ mode, raw }: { mode: FeedMode; raw: FeedRawData }) {
  const [olderOpen, setOlderOpen] = useState(false);

  const { cycles, avgGPerHeadDay, reliableCount, avgFcr, avgKgPerWeaned } =
    useMemo(() => computeFeedCycles(raw, mode, toYmd(new Date())), [raw, mode]);

  const maxG = useMemo(
    () =>
      cycles.reduce(
        (max, c) =>
          c.gPerHeadDay !== null && c.gPerHeadDay > max ? c.gPerHeadDay : max,
        0,
      ),
    [cycles],
  );

  const text = MODE_TEXT[mode];

  if (cycles.length === 0) {
    return <p className="fcv-empty">{text.empty}</p>;
  }

  // Цикл, що триває, завжди найновіший (перший у списку), тому його теж
  // враховуємо в кількості карток, які показуються одразу.
  const ongoingCount = cycles.filter((c) => c.ongoing).length;
  const visibleCount = ongoingCount + VISIBLE_COMPLETED;
  const recent = cycles.slice(0, visibleCount);
  const older = cycles.slice(visibleCount);
  const olderId = `fcv-older-${mode}`;

  return (
    <>
      <div className="fcv-summary">
        <span className="fcv-summary-label">{text.summaryLabel}</span>
        <span className="fcv-summary-value">
          {fmt(avgGPerHeadDay, 0)}
          {avgGPerHeadDay !== null && (
            <span className="fcv-summary-unit"> г на голову за добу</span>
          )}
        </span>
        <span className="fcv-summary-sub">
          {reliableCount > 0
            ? `Середнє по завершених замісах: ${reliableCount}`
            : "Потрібен хоча б один завершений заміс"}
        </span>
        {mode === "breeding" && avgKgPerWeaned !== null && (
          <span className="fcv-summary-sub fcv-summary-fcr">
            Середня конверсія: {fmt(avgKgPerWeaned)} кг корму на 1 відлучене
            кроленя
          </span>
        )}
        {mode === "fattening" && avgFcr !== null && (
          <span className="fcv-summary-sub fcv-summary-fcr">
            Середня конверсія: {fmt(avgFcr)} кг корму на 1 кг приросту
          </span>
        )}
      </div>

      {recent.map((c) => (
        <CycleCard key={c.key} cycle={c} maxG={maxG} mode={mode} />
      ))}

      {older.length > 0 && (
        <div className="fcv-accordion">
          <button
            type="button"
            className={`fcv-accordion-toggle ${olderOpen ? "open" : ""}`}
            aria-expanded={olderOpen}
            aria-controls={olderId}
            onClick={() => setOlderOpen((v) => !v)}
          >
            <span>Попередні заміси ({older.length})</span>
            <span className="fcv-accordion-chevron" aria-hidden="true">
              ▾
            </span>
          </button>
          {olderOpen && (
            <div id={olderId} className="fcv-accordion-body">
              {older.map((c) => (
                <CycleCard key={c.key} cycle={c} maxG={maxG} mode={mode} />
              ))}
            </div>
          )}
        </div>
      )}

      <p className="fcv-note">
        Заміс вважається використаним від дати запису до дня перед наступним
        замісом. {text.note} Різка зміна відносно попереднього заміса (від{" "}
        {NOTABLE_DELTA_PCT}%) підсвічується: це привід перевірити розсип корму,
        поїдання або здоров'я тварин.
      </p>
    </>
  );
}

export default function FeedCyclesView({ raw }: Props) {
  const [mode, setMode] = useState<FeedMode>("breeding");

  return (
    <div className="fcv">
      <div className="stats-tabs fcv-mode-switch">
        {modeOptions.map((o) => (
          <button
            key={o.value}
            type="button"
            className={`stats-tab ${mode === o.value ? "active" : ""}`}
            onClick={() => setMode(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>

      <CyclesList key={mode} mode={mode} raw={raw} />
    </div>
  );
}
