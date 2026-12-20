// Додано: push-сповіщення перенесено зі спливаючого вікна SettingsModal.
// Логіка та сама; старе вікно поки лишається в коді до остаточної перевірки.
import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { logError } from "../../../lib/logError";
import {
  getPushSubscriptionStatus,
  subscribeToPush,
  unsubscribeFromPush,
} from "../../../utils/pushNotifications";

interface Props {
  userId: string;
}

export default function PushSection({ userId }: Props) {
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [pushError, setPushError] = useState("");

  useEffect(() => {
    getPushSubscriptionStatus()
      .then(setPushEnabled)
      .catch((err) => logError("Cabinet.pushStatus", err));
  }, []);

  async function handleToggle() {
    setPushLoading(true);
    setPushError("");
    try {
      if (pushEnabled) {
        await unsubscribeFromPush();
        setPushEnabled(false);
      } else {
        const ok = await subscribeToPush(userId);
        if (!ok) {
          setPushError(
            "Не вдалося увімкнути сповіщення. Перевір дозволи браузера.",
          );
        } else {
          setPushEnabled(true);
        }
      }
    } catch (err) {
      logError("Cabinet.handleTogglePush", err);
      setPushError("Сталася помилка. Спробуй ще раз.");
    }
    setPushLoading(false);
  }

  return (
    <section className="cabinet-card" aria-labelledby="cab-push-title">
      <header className="cabinet-card-head">
        <span className="cabinet-card-icon" aria-hidden="true">
          {pushEnabled ? <Bell size={20} /> : <BellOff size={20} />}
        </span>
        <div>
          <p className="cabinet-eyebrow">Нагадування</p>
          <h2 id="cab-push-title" className="cabinet-card-title">
            Push-сповіщення
          </h2>
        </div>
        <span
          className="cabinet-chip"
          data-level={pushEnabled ? "ok" : "unlimited"}
        >
          {pushEnabled ? "Увімкнено" : "Вимкнено"}
        </span>
      </header>
      <p className="cabinet-note">
        Нагадування про вакцинації, окроли та інші події кабінету прямо в
        браузер.
      </p>
      {pushError && <p className="cabinet-error">{pushError}</p>}
      <div className="cabinet-actions">
        <button
          type="button"
          className="cabinet-btn cabinet-btn--primary"
          onClick={handleToggle}
          disabled={pushLoading}
        >
          {pushLoading
            ? "Зачекай..."
            : pushEnabled
              ? "Вимкнути сповіщення"
              : "Дозволити сповіщення"}
        </button>
      </div>
    </section>
  );
}
