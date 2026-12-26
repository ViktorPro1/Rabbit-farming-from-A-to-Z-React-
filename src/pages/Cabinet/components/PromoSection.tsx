// Додано: блок кабінету для вимкнення повідомлень про спільноти.
// Вибір зберігається в акаунті (user_metadata), тому діє на всіх пристроях.
// Нових таблиць чи колонок у базі не потрібно.
import { useState } from "react";
import { Megaphone } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../../lib/supabase";
import { logError } from "../../../lib/logError";
import { isPromoOff, setPromoOff } from "../../../utils/promoSettings";

interface Props {
  session: Session;
}

export default function PromoSection({ session }: Props) {
  const [off, setOff] = useState<boolean>(
    () => session.user.user_metadata?.promo_off ?? isPromoOff(),
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function toggle() {
    const next = !off;
    setSaving(true);
    setFailed(false);
    const { error } = await supabase.auth.updateUser({
      data: { promo_off: next },
    });
    setSaving(false);
    if (error) {
      logError("PromoSection", error);
      setFailed(true);
      return;
    }
    setPromoOff(next);
    setOff(next);
  }

  return (
    <section className="cabinet-card" aria-labelledby="cab-promo-title">
      <header className="cabinet-card-head">
        <span className="cabinet-card-icon" aria-hidden="true">
          <Megaphone size={20} />
        </span>
        <div>
          <p className="cabinet-eyebrow">Повідомлення</p>
          <h2 id="cab-promo-title" className="cabinet-card-title">
            Запрошення у спільноти
          </h2>
        </div>
      </header>

      <p className="cabinet-note">
        {off
          ? "Спливаючі повідомлення вимкнено. Ви їх більше не побачите, доки самі не ввімкнете."
          : "Інколи на сайті з'являються запрошення у наші групи та прохання залишити відгук."}
      </p>

      <div className="cabinet-actions">
        <button
          type="button"
          className={`cabinet-btn ${off ? "cabinet-btn--ghost" : "cabinet-btn--primary"}`}
          onClick={toggle}
          disabled={saving}
        >
          {off ? "Увімкнути повідомлення" : "Більше не показувати"}
        </button>
      </div>

      {failed && (
        <p className="cabinet-error" role="alert">
          Не вдалося зберегти. Перевірте інтернет і спробуйте ще раз.
        </p>
      )}
    </section>
  );
}
