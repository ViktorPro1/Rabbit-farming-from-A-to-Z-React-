// Додано: сторінка особистого кабінету (/cabinet) замість спливаючого вікна.
// Дані підписки й тарифу беруться з того, що вже веде адмінка (profiles),
// кількість голів рахується з даних власника; у базу нічого не додається.
// Профіль і push показуються завжди, навіть якщо дані підписки не завантажились.
import type { Session } from "@supabase/supabase-js";
import { Crown } from "lucide-react";
import { useAvatarUrl } from "../../hooks/useAvatarUrl";
import { useCabinetStatus } from "./useCabinetStatus";
import { LEVEL_CHIP, PLAN_LABELS } from "./cabinetLabels";
import SubscriptionSection from "./components/SubscriptionSection";
import HerdSection from "./components/HerdSection";
import ProfileSection from "./components/ProfileSection";
import PushSection from "./components/PushSection";
import QuickLinks from "./components/QuickLinks";
import PromoSection from "./components/PromoSection";
import "./Cabinet.css";

interface Props {
  session: Session;
}

export default function Cabinet({ session }: Props) {
  const { loading, error, data, reload } = useCabinetStatus(session.user.id);

  const displayName: string = session.user.user_metadata?.display_name || "";
  const email = session.user.email || "";
  const avatarUrl = useAvatarUrl(
    session.user.user_metadata?.avatar_path ?? null,
  );
  const expired = data?.subscription.level === "expired";

  return (
    <main className="cabinet-page">
      <section
        className="cabinet-hero"
        data-level={data?.subscription.level ?? "loading"}
      >
        <div className="cabinet-hero-avatar">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" />
          ) : (
            <span aria-hidden="true">
              {(email || "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="cabinet-hero-text">
          <p className="cabinet-hero-eyebrow">Особистий кабінет</p>
          <h1 className="cabinet-hero-name">{displayName || email}</h1>
          {displayName && <p className="cabinet-hero-email">{email}</p>}
          {data && (
            <div className="cabinet-hero-badges">
              <span className="cabinet-badge">
                <Crown size={14} aria-hidden="true" />
                {PLAN_LABELS[data.profile.plan_type]}
              </span>
              <span
                className="cabinet-chip"
                data-level={data.subscription.level}
              >
                {LEVEL_CHIP[data.subscription.level]}
              </span>
            </div>
          )}
        </div>
      </section>

      {loading && (
        <div
          className="cabinet-grid"
          aria-busy="true"
          aria-label="Завантаження кабінету"
        >
          <div className="cabinet-skeleton" />
          <div className="cabinet-skeleton" />
        </div>
      )}

      {!loading && error && (
        <div
          className="cabinet-card cabinet-card--wide cabinet-card--error"
          role="alert"
        >
          <h2 className="cabinet-card-title">
            Не вдалося завантажити дані підписки
          </h2>
          <p className="cabinet-note">
            Перевірте інтернет-з'єднання і спробуйте ще раз. Якщо проблема не
            зникає, зверніться до адміністратора.
          </p>
          <div className="cabinet-actions">
            <button
              type="button"
              className="cabinet-btn cabinet-btn--primary"
              onClick={reload}
            >
              Спробувати ще раз
            </button>
          </div>
        </div>
      )}

      <div className="cabinet-grid">
        {!loading && data && (
          <>
            <SubscriptionSection
              subscription={data.subscription}
              planType={data.profile.plan_type}
              createdAt={data.profile.created_at}
            />
            {/* Прострочений доступ: облік закритий, тож голови не показуємо */}
            {!expired && (
              <HerdSection
                herd={data.herd}
                parts={data.herdParts}
                tariff={data.tariff}
                planType={data.profile.plan_type}
                error={data.herdError}
                onRetry={reload}
              />
            )}
          </>
        )}
        <ProfileSection session={session} />
        {/* Додано: обгортка, щоб на десктопі блок повідомлень стояв
            під push-сповіщеннями в правій колонці */}
        <div className="cabinet-stack">
          <PushSection userId={session.user.id} />
          {/* Додано: вимкнення повідомлень про спільноти */}
          <PromoSection session={session} />
        </div>
        {!loading && data && !expired && <QuickLinks />}
      </div>
    </main>
  );
}
