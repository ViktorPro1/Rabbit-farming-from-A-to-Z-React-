// Додано: блок "Тариф і поголів'я". Кількість голів рахується в застосунку
// з даних власника (див. useCabinetStatus), нічого не додається до бази.
import { Link } from "react-router-dom";
import { Fence, Gauge, Rabbit, ShieldAlert, Wheat } from "lucide-react";
import type { PlanType, TariffType } from "../../Admin/types";
import type { HerdParts, HerdStatus } from "../cabinetStatus";
import { PLAN_LABELS, TARIFF_LABELS } from "../cabinetLabels";

interface Props {
  herd: HerdStatus | null;
  parts: HerdParts | null;
  tariff: TariffType | null;
  planType: PlanType;
  error: boolean;
  onRetry: () => void;
}

const RADIUS = 58;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const ROWS: {
  key: keyof HerdParts;
  label: string;
  hint: string;
  Icon: typeof Rabbit;
}[] = [
  {
    key: "registry",
    label: "Реєстр",
    hint: "Активні кролики в обліку",
    Icon: Rabbit,
  },
  {
    key: "fattening",
    label: "Відгодівля",
    hint: "Кролі на відгодівлі",
    Icon: Wheat,
  },
  {
    key: "quarantine",
    label: "Карантин",
    hint: "Яких немає в реєстрі",
    Icon: ShieldAlert,
  },
  {
    key: "paddocks",
    label: "Вольєри",
    hint: "Самки, яких немає в реєстрі",
    Icon: Fence,
  },
];

function hintText(herd: HerdStatus, tariff: TariffType | null): string | null {
  if (tariff === "base") {
    if (herd.level === "over") {
      return "Поголів'я перевищило 100 голів — це межа базового тарифу. Для такого обсягу діє тариф для більшого поголів'я. Технічного обмеження немає, але краще оформити відповідний тариф.";
    }
    if (herd.level === "approaching") {
      return `Ви наближаєтесь до межі базового тарифу, лишилось голів: ${herd.remaining}.`;
    }
    return `Ви в межах базового тарифу, до 100 голів лишилось: ${herd.remaining}.`;
  }
  if (tariff === "large") {
    return herd.total > herd.limit
      ? "Ваш тариф розрахований на поголів'я понад 100 голів."
      : null;
  }
  return null;
}

export default function HerdSection({
  herd,
  parts,
  tariff,
  planType,
  error,
  onRetry,
}: Props) {
  const showLimit = tariff === "base";
  const level = tariff === null ? "neutral" : (herd?.level ?? "ok");
  const offset = herd
    ? CIRCUMFERENCE *
      (1 - (showLimit ? herd.percent : herd.total > 0 ? 100 : 0) / 100)
    : CIRCUMFERENCE;

  return (
    <section
      className="cabinet-card"
      data-level={level}
      aria-labelledby="cab-herd-title"
    >
      <header className="cabinet-card-head">
        <span className="cabinet-card-icon" aria-hidden="true">
          <Gauge size={20} />
        </span>
        <div>
          <p className="cabinet-eyebrow">Тариф</p>
          <h2 id="cab-herd-title" className="cabinet-card-title">
            Поголів'я
          </h2>
        </div>
      </header>

      {error || !herd || !parts ? (
        <div className="cabinet-inline-error" role="alert">
          <p>
            Не вдалося порахувати поголів'я. Перевірте інтернет і спробуйте ще
            раз.
          </p>
          <button
            type="button"
            className="cabinet-btn cabinet-btn--ghost"
            onClick={onRetry}
          >
            Спробувати ще раз
          </button>
        </div>
      ) : (
        <>
          <div className="cabinet-herd-main">
            <div
              className="cabinet-ring"
              role="img"
              aria-label={
                showLimit
                  ? `Голів: ${herd.total} з ${herd.limit}`
                  : `Голів: ${herd.total}`
              }
            >
              <svg
                viewBox="0 0 140 140"
                width="100%"
                height="100%"
                aria-hidden="true"
              >
                <circle
                  className="cabinet-ring-track"
                  cx="70"
                  cy="70"
                  r={RADIUS}
                />
                <circle
                  className="cabinet-ring-value"
                  data-level={level}
                  cx="70"
                  cy="70"
                  r={RADIUS}
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={offset}
                  transform="rotate(-90 70 70)"
                />
              </svg>
              <div className="cabinet-ring-center">
                <span
                  className="cabinet-ring-number"
                  data-testid="cabinet-herd-total"
                >
                  {herd.total}
                </span>
                <span className="cabinet-ring-sub">
                  {showLimit ? `з ${herd.limit}` : "голів"}
                </span>
              </div>
            </div>

            <div className="cabinet-tariff">
              {tariff ? (
                <>
                  <p className="cabinet-muted">Ваш тариф</p>
                  <p className="cabinet-big cabinet-big--sm">
                    {TARIFF_LABELS[tariff].title}
                  </p>
                  <p className="cabinet-muted">{TARIFF_LABELS[tariff].limit}</p>
                </>
              ) : (
                <>
                  <p className="cabinet-muted">Тариф</p>
                  <p className="cabinet-big cabinet-big--sm">
                    {PLAN_LABELS[planType]}
                  </p>
                  <p className="cabinet-muted">
                    Для вашого типу доступу тариф не застосовується
                  </p>
                </>
              )}
            </div>
          </div>

          {hintText(herd, tariff) && (
            <p className="cabinet-note" data-level={herd.level}>
              {hintText(herd, tariff)}
              {tariff === "base" && herd.level === "over" && (
                <>
                  {" "}
                  <Link to="/subscription">Докладніше про тарифи</Link>
                </>
              )}
            </p>
          )}

          <ul className="cabinet-breakdown">
            {ROWS.map(({ key, label, hint, Icon }) => {
              const value = parts[key];
              const share =
                herd.total > 0 ? Math.round((value / herd.total) * 100) : 0;
              return (
                <li key={key}>
                  <span className="cabinet-breakdown-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className="cabinet-breakdown-text">
                    <strong>{label}</strong>
                    <small>{hint}</small>
                  </span>
                  <span className="cabinet-breakdown-value">{value}</span>
                  <span className="cabinet-breakdown-bar" aria-hidden="true">
                    <span style={{ width: `${share}%` }} />
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="cabinet-footnote">
            Молодняк у гніздах до цієї цифри не входить. Рахуються активні
            тварини реєстру, відгодівля, а також тварини в карантині й вольєрах,
            яких немає в реєстрі.
          </p>
        </>
      )}
    </section>
  );
}
