// Змінено: додано іконку в заголовок (як в інших блоках)
import { Megaphone } from "lucide-react";
// Блок адмінки: текст бігучого рядка привітань + кнопки «Зберегти» та «Увімкнути/Вимкнути».
import { useState } from "react";
import { AccordionSection } from "./AccordionSection/AccordionSection";
import { supabase } from "../../../lib/supabase";
import { logError } from "../../../lib/logError";
import {
  GREETING_MAX_LENGTH,
  GREETING_SETTING_KEY,
  setGreetingTicker,
  useGreetingTicker,
} from "../../../hooks/useGreetingTicker";

type Status = { kind: "success" | "error"; text: string } | null;

export function GreetingTickerSection() {
  const saved = useGreetingTicker();
  // null — користувач ще не змінював текст, показуємо збережений
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const value = draft ?? saved.text;
  const trimmed = value.trim();
  const dirty = trimmed !== saved.text;

  async function persist(enabled: boolean, text: string) {
    setBusy(true);
    setStatus(null);
    const { error } = await supabase.from("site_settings").upsert({
      key: GREETING_SETTING_KEY,
      value: { enabled, text },
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (error) {
      logError("GreetingTickerSection.save", error);
      setStatus({
        kind: "error",
        text: "Не вдалося зберегти. Спробуйте ще раз.",
      });
      return false;
    }
    // Оновлюємо стан одразу: у адміна рядок змінюється без перезавантаження
    setGreetingTicker({ enabled: enabled && text !== "", text });
    return true;
  }

  async function handleSave() {
    // Порожній текст не може бути увімкненим
    const ok = await persist(saved.enabled && trimmed !== "", trimmed);
    if (ok) {
      setDraft(null);
      setStatus({ kind: "success", text: "Текст збережено." });
    }
  }

  async function handleToggle() {
    if (!saved.enabled && saved.text === "") {
      setStatus({
        kind: "error",
        text: "Спочатку введіть текст і натисніть «Зберегти».",
      });
      return;
    }
    const next = !saved.enabled;
    // Перемикач змінює лише стан; незбережена правка тексту не публікується
    const ok = await persist(next, saved.text);
    if (ok) {
      setStatus({
        kind: "success",
        text: next ? "Бігучий рядок увімкнено." : "Бігучий рядок вимкнено.",
      });
    }
  }

  return (
    // Змінено: замість <div className="admin-section"> з <h2> — акордеон; заголовок і лічильник ті самі
    <AccordionSection
      title={
        <>
          <Megaphone
            size={18}
            className="admin-title-icon"
            aria-hidden="true"
          />
          Рядок привітань і оголошень
        </>
      }
    >
      <p className="admin-push-hint">
        Рядок з'являється внизу головного екрана.{" "}
        <span
          className={`admin-greeting-badge ${saved.enabled ? "admin-greeting-badge--on" : ""}`}
        >
          {saved.enabled ? "Увімкнено" : "Вимкнено"}
        </span>
      </p>

      <div className="admin-push-form">
        <label htmlFor="greeting-text">
          Текст привітання або оголошення
          <span className="admin-push-counter">
            {value.length}/{GREETING_MAX_LENGTH}
          </span>
        </label>
        <textarea
          id="greeting-text"
          name="greetingText"
          rows={3}
          maxLength={GREETING_MAX_LENGTH}
          placeholder="Наприклад: З Днем святого Миколая! Тепла, затишку і здоров'я вашим кролям та вашій родині"
          value={value}
          disabled={busy}
          onChange={(e) => setDraft(e.target.value)}
        />

        <div className="admin-greeting-actions">
          <button
            type="button"
            className="admin-btn-add"
            onClick={handleSave}
            disabled={busy || !dirty}
          >
            Зберегти
          </button>
          <button
            type="button"
            className={`admin-btn-generate ${saved.enabled ? "admin-greeting-off" : ""}`}
            onClick={handleToggle}
            disabled={busy}
            aria-pressed={saved.enabled}
          >
            {saved.enabled ? "Вимкнути рядок" : "Увімкнути рядок"}
          </button>
        </div>
      </div>

      {status && (
        <p
          className={status.kind === "error" ? "admin-error" : "admin-success"}
          role={status.kind === "error" ? "alert" : "status"}
        >
          {status.text}
        </p>
      )}
    </AccordionSection>
  );
}
