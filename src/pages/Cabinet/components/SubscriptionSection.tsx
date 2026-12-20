// Додано: блок "Підписка" на сторінці кабінету. Для пробного періоду
// (plan_type = trial) показує окреме пояснення і лічильник днів.
import { Link } from "react-router-dom";
import {
  CalendarClock,
  Gift,
  Infinity as InfinityIcon,
  Mail,
  Send,
} from "lucide-react";
import type { PlanType } from "../../Admin/types";
import { formatDays, type SubscriptionStatus } from "../cabinetStatus";
import {
  CONTACT_EMAIL,
  CONTACT_TELEGRAM,
  LEVEL_CHIP,
  PLAN_LABELS,
  formatLongDate,
} from "../cabinetLabels";

interface Props {
  subscription: SubscriptionStatus;
  planType: PlanType;
  createdAt: string | null;
}

const PLAN_NOTES: Record<PlanType, string> = {
  trial:
    "Це пробний доступ. Після завершення доступ до кабінету призупиняється.",
  paid: "Підписка оформлена, кабінет працює у повному обсязі.",
  founder: "Статус засновника проєкту.",
  vip: "VIP-доступ без обмеження за часом.",
};

export default function SubscriptionSection({
  subscription,
  planType,
  createdAt,
}: Props) {
  const { level, daysLeft, endDate, isTrial } = subscription;
  const needsAction =
    level === "expired" ||
    level === "critical" ||
    level === "warning" ||
    (isTrial && level !== "unlimited");

  return (
    <section
      className="cabinet-card"
      data-level={level}
      aria-labelledby="cab-sub-title"
    >
      <header className="cabinet-card-head">
        <span className="cabinet-card-icon" aria-hidden="true">
          {isTrial ? <Gift size={20} /> : <CalendarClock size={20} />}
        </span>
        <div>
          <p className="cabinet-eyebrow">Підписка</p>
          <h2 id="cab-sub-title" className="cabinet-card-title">
            {PLAN_LABELS[planType]}
          </h2>
        </div>
        <span className="cabinet-chip" data-level={level}>
          {LEVEL_CHIP[level]}
        </span>
      </header>

      <div className="cabinet-sub-figure">
        {level === "unlimited" && (
          <>
            <InfinityIcon size={44} aria-hidden="true" />
            <div>
              <p className="cabinet-big">Без обмеження за часом</p>
              <p className="cabinet-muted">Дата завершення не встановлена</p>
            </div>
          </>
        )}
        {(level === "ok" || level === "warning" || level === "critical") &&
          daysLeft !== null &&
          endDate && (
            <div>
              <p className="cabinet-muted">
                {isTrial ? "До завершення пробного періоду" : "До завершення"}
              </p>
              <p className="cabinet-big" data-testid="cabinet-days-left">
                {formatDays(daysLeft)}
              </p>
              <p className="cabinet-muted">Діє до {formatLongDate(endDate)}</p>
            </div>
          )}
        {level === "expired" && endDate && (
          <div>
            <p className="cabinet-big">Термін доступу закінчився</p>
            <p className="cabinet-muted">
              Завершився {formatLongDate(endDate)}
            </p>
          </div>
        )}
        {level === "unknown" && (
          <p className="cabinet-muted">
            Не вдалося визначити дату завершення. Зверніться до нас.
          </p>
        )}
      </div>

      <dl className="cabinet-facts">
        <div>
          <dt>Тип доступу</dt>
          <dd>{PLAN_LABELS[planType]}</dd>
        </div>
        {createdAt && (
          <div>
            <dt>У кабінеті з</dt>
            <dd>{formatLongDate(new Date(createdAt))}</dd>
          </div>
        )}
      </dl>

      <p className="cabinet-note">
        {/* Для простроченого доступу загальна примітка про план була б
            хибною ("кабінет працює"), тому показуємо текст про призупинення,
            як на екрані AccessGuard. */}
        {level === "expired"
          ? "Доступ до кабінету призупинено. Щоб продовжити користуватись обліком, оформіть або продовжіть підписку."
          : PLAN_NOTES[planType]}
      </p>

      {needsAction && (
        <div className="cabinet-actions">
          <Link to="/subscription" className="cabinet-btn cabinet-btn--primary">
            Що входить у підписку
          </Link>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="cabinet-btn cabinet-btn--ghost"
          >
            <Mail size={16} aria-hidden="true" />
            Написати на пошту
          </a>
          <a
            href={CONTACT_TELEGRAM}
            target="_blank"
            rel="noreferrer"
            className="cabinet-btn cabinet-btn--ghost"
          >
            <Send size={16} aria-hidden="true" />
            Телеграм
          </a>
        </div>
      )}
    </section>
  );
}
