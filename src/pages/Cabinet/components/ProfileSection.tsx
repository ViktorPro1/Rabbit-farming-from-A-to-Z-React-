// Додано: фото кабінету і відображуване ім'я перенесено зі спливаючого вікна
// SettingsModal. Логіка збереження не змінювалась (дані лишаються в
// user_metadata: display_name, avatar_path). Старе вікно поки лишається в
// коді до остаточної перевірки нової сторінки.
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { Camera, UserRound } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { logError } from "../../../lib/logError";
import { uploadAvatar, removeAvatar } from "../../../utils/photoStorage";
import { useAvatarUrl } from "../../../hooks/useAvatarUrl";
import { isLikelyImageFile } from "../../../utils/imageCompress";

interface Props {
  session: Session;
}

export default function ProfileSection({ session }: Props) {
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [displayName, setDisplayName] = useState(
    session.user.user_metadata?.display_name || "",
  );
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [nameError, setNameError] = useState("");

  const [avatarPath, setAvatarPath] = useState<string | null>(
    session.user.user_metadata?.avatar_path ?? null,
  );
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const avatarFileRef = useRef<HTMLInputElement | null>(null);
  const avatarUrl = useAvatarUrl(avatarPath);

  useEffect(() => {
    return () => {
      if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    };
  }, []);

  async function handleSaveName() {
    setNameSaving(true);
    setNameError("");
    setNameSaved(false);
    const { error } = await supabase.auth.updateUser({
      data: { display_name: displayName.trim() },
    });
    if (error) {
      setNameError("Помилка збереження. Спробуй ще раз.");
    } else {
      setNameSaved(true);
      savedTimeoutRef.current = setTimeout(() => setNameSaved(false), 3000);
    }
    setNameSaving(false);
  }

  // Порядок: завантажити файл -> записати шлях у метадані -> видалити старий.
  // Якщо запис метаданих не вдався, новий файл прибирається.
  async function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // дозволяє обрати той самий файл повторно
    if (!file) return;
    setAvatarError("");
    if (!isLikelyImageFile(file)) {
      setAvatarError("Оберіть файл із зображенням.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setAvatarError("Фото завелике (понад 20 МБ).");
      return;
    }

    setAvatarBusy(true);
    const oldPath = avatarPath;
    let newPath: string | null = null;
    let saved = false;
    try {
      newPath = await uploadAvatar(session.user.id, file);
      const { error } = await supabase.auth.updateUser({
        data: { avatar_path: newPath },
      });
      if (error) throw error;
      saved = true;
      setAvatarPath(newPath);
      if (oldPath) await removeAvatar(oldPath);
    } catch (err) {
      logError("Cabinet.avatarUpload", err);
      if (newPath && !saved) await removeAvatar(newPath);
      setAvatarError("Не вдалося зберегти фото. Спробуй ще раз.");
    } finally {
      setAvatarBusy(false);
    }
  }

  // Спершу метадані, потім файл
  async function handleAvatarDelete() {
    if (!avatarPath) return;
    setAvatarError("");
    setAvatarBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { avatar_path: null },
      });
      if (error) throw error;
      await removeAvatar(avatarPath);
      setAvatarPath(null);
    } catch (err) {
      logError("Cabinet.avatarDelete", err);
      setAvatarError("Не вдалося видалити фото. Спробуй ще раз.");
    } finally {
      setAvatarBusy(false);
    }
  }

  return (
    <section className="cabinet-card" aria-labelledby="cab-profile-title">
      <header className="cabinet-card-head">
        <span className="cabinet-card-icon" aria-hidden="true">
          <UserRound size={20} />
        </span>
        <div>
          <p className="cabinet-eyebrow">Профіль</p>
          <h2 id="cab-profile-title" className="cabinet-card-title">
            Фото та назва
          </h2>
        </div>
      </header>

      <div className="cabinet-avatar-row">
        <div className="cabinet-avatar-circle">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Фото кабінету" />
          ) : (
            <span aria-hidden="true">
              {(session.user.email || "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="cabinet-avatar-actions">
          <input
            ref={avatarFileRef}
            id="cabinet-avatar-input"
            name="avatar"
            type="file"
            accept="image/*"
            aria-label="Обрати файл фото кабінету"
            className="cabinet-file-input"
            onChange={handleAvatarChange}
          />
          <button
            type="button"
            className="cabinet-btn cabinet-btn--ghost"
            onClick={() => avatarFileRef.current?.click()}
            disabled={avatarBusy}
          >
            <Camera size={16} aria-hidden="true" />
            {avatarBusy
              ? "Обробка..."
              : avatarPath
                ? "Замінити фото"
                : "Додати фото"}
          </button>
          {avatarPath && (
            <button
              type="button"
              className="cabinet-btn cabinet-btn--ghost"
              onClick={handleAvatarDelete}
              disabled={avatarBusy}
            >
              Видалити фото
            </button>
          )}
        </div>
      </div>
      {avatarError && <p className="cabinet-error">{avatarError}</p>}

      <label className="cabinet-label" htmlFor="cabinet-display-name">
        Відображуване ім'я або назва господарства
      </label>
      <p className="cabinet-hint">
        Замінить електронну пошту у заголовку. Наприклад: «Вухані Петровича» або
        «ФГ Прозоро».
      </p>
      <p className="cabinet-hint">
        Від цього імені залежить нумерація ваших кроликів: до коду додаються
        перші літери двох перших слів (наприклад, «Вухані Петровича» дає
        VP-F007). Змінюйте його обережно.
      </p>
      <input
        id="cabinet-display-name"
        name="display_name"
        className="cabinet-input"
        type="text"
        placeholder="Введіть нік або назву..."
        value={displayName}
        maxLength={60}
        onChange={(e) => setDisplayName(e.target.value)}
      />
      {nameError && <p className="cabinet-error">{nameError}</p>}
      {nameSaved && <p className="cabinet-success">Збережено</p>}
      <div className="cabinet-actions">
        <button
          type="button"
          className="cabinet-btn cabinet-btn--primary"
          onClick={handleSaveName}
          disabled={nameSaving}
        >
          {nameSaving ? "Збереження..." : "Зберегти"}
        </button>
      </div>
    </section>
  );
}
