// Додано (майданчик, крок 2): вікно «Виставити на продаж» для картки кроля
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { supabase } from "../../../lib/supabase";
import { logError } from "../../../lib/logError";
import { calcAgeLabel } from "../../../utils/calcAge";
import type { Rabbit } from "../types";
import "./SellModal.css";

const REGIONS = [
  "Вінницька",
  "Волинська",
  "Дніпропетровська",
  "Донецька",
  "Житомирська",
  "Закарпатська",
  "Запорізька",
  "Івано-Франківська",
  "Київська",
  "м. Київ",
  "Кіровоградська",
  "Луганська",
  "Львівська",
  "Миколаївська",
  "Одеська",
  "Полтавська",
  "Рівненська",
  "Сумська",
  "Тернопільська",
  "Харківська",
  "Херсонська",
  "Хмельницька",
  "Черкаська",
  "Чернівецька",
  "Чернігівська",
];

interface Listing {
  id: string;
  price: number;
  status: "active" | "sold" | "hidden";
  expires_at: string;
}

type View = "loading" | "form" | "listed" | "hidden" | "noaccess" | "error";

interface Props {
  rabbit: Rabbit;
  thumbUrl?: string;
  onClose: () => void;
}

export default function SellModal({ rabbit, thumbUrl, onClose }: Props) {
  const [view, setView] = useState<View>("loading");
  const [listing, setListing] = useState<Listing | null>(null);
  const [breed, setBreed] = useState(rabbit.breed ?? "");
  const [price, setPrice] = useState("");
  const [region, setRegion] = useState("");
  const [contact, setContact] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  // зміна лічильника перечитує стан після дій
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const userId = auth.user?.id;
        if (!userId) throw new Error("Немає користувача");

        // колонку contact тут не читаємо: прямий доступ до неї закритий
        const found = await supabase
          .from("market_listings")
          .select("id, price, status, expires_at")
          .eq("rabbit_id", rabbit.id)
          .eq("seller_id", userId)
          .in("status", ["active", "hidden"]);
        if (found.error) throw found.error;

        const rows = (found.data ?? []) as Listing[];
        const hidden = rows.find((r) => r.status === "hidden");
        const active = rows.find(
          (r) => r.status === "active" && new Date(r.expires_at) > new Date(),
        );
        if (cancelled) return;
        if (hidden) return setView("hidden");
        if (active) {
          setListing(active);
          return setView("listed");
        }

        // те саме правило, що й у базі (app_private.can_sell)
        const profile = await supabase
          .from("profiles")
          .select("plan_type, access_until")
          .eq("id", userId)
          .maybeSingle();
        if (profile.error) throw profile.error;
        if (cancelled) return;

        const p = profile.data;
        const allowed =
          !!p &&
          ["paid", "founder", "vip"].includes(p.plan_type) &&
          (!p.access_until || new Date(p.access_until) > new Date());
        setView(allowed ? "form" : "noaccess");
      } catch (err) {
        logError("SellModal.load", err);
        if (!cancelled) setView("error");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [rabbit.id, version]);

  // Escape закриває вікно
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const { error } = await supabase.from("market_listings").insert({
      rabbit_id: rabbit.id,
      breed: breed.trim(),
      gender: rabbit.gender,
      birth_date: rabbit.birth_date || null,
      photo_path: rabbit.photo_path,
      price: Number(price),
      region,
      contact: contact.trim(),
      description: description.trim(),
    });
    setBusy(false);

    if (error) {
      logError("SellModal.insert", error);
      // P0001 — повідомлення з тригера бази (ліміт 10), воно українською
      setMessage(
        error.code === "P0001"
          ? error.message
          : "Не вдалося виставити. Перевірте поля та спробуйте ще раз.",
      );
      return;
    }
    setVersion((v) => v + 1);
  }

  async function finishListing(action: "sold" | "remove") {
    if (!listing) return;
    setBusy(true);
    setMessage("");
    const table = supabase.from("market_listings");
    const { error } =
      action === "sold"
        ? await table.update({ status: "sold" }).eq("id", listing.id)
        : await table.delete().eq("id", listing.id);
    setBusy(false);

    if (error) {
      logError("SellModal.finish", error);
      setMessage("Не вдалося виконати дію. Спробуйте ще раз.");
      return;
    }
    onClose();
  }

  // portal: вікно не залежить від стилів картки
  return createPortal(
    <div className="sell-overlay">
      {/* клік по затемненню закриває вікно */}
      <button
        type="button"
        className="sell-backdrop"
        onClick={onClose}
        tabIndex={-1}
        aria-hidden="true"
      />
      <div
        className="sell-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Продаж: ${rabbit.name}`}
      >
        <div className="sell-ticket">
          {rabbit.photo_path && thumbUrl && <img src={thumbUrl} alt="" />}
          <div>
            <span className="sell-eyebrow">Оголошення про продаж</span>
            <h2>{rabbit.name}</h2>
            <p>
              {rabbit.gender === "female" ? "Самка" : "Самець"}
              {rabbit.birth_date && `, ${calcAgeLabel(rabbit.birth_date)}`}
            </p>
          </div>
          <button
            type="button"
            className="sell-close"
            onClick={onClose}
            aria-label="Закрити"
          >
            ✕
          </button>
        </div>

        <div className="sell-body">
          {view === "loading" && <p>Завантаження...</p>}
          {view === "error" && (
            <p role="alert">Не вдалося перевірити дані. Спробуйте пізніше.</p>
          )}
          {view === "noaccess" && (
            <p>
              Виставляти кроликів на продаж можна з платною підпискою.{" "}
              <Link to="/subscription">Що входить у підписку</Link>
            </p>
          )}
          {view === "hidden" && (
            <p>Оголошення про цього кроля приховане адміністратором.</p>
          )}

          {view === "listed" && listing && (
            <>
              <p>
                Виставлено за <strong>{listing.price} грн</strong> до{" "}
                {new Date(listing.expires_at).toLocaleDateString("uk-UA")}.
              </p>
              <div className="sell-actions">
                <button
                  type="button"
                  className="sell-primary"
                  disabled={busy}
                  onClick={() => finishListing("sold")}
                >
                  Продано
                </button>
                <button
                  type="button"
                  className="sell-secondary"
                  disabled={busy}
                  onClick={() => finishListing("remove")}
                >
                  Зняти з продажу
                </button>
              </div>
            </>
          )}

          {view === "form" && (
            <form className="sell-form" onSubmit={handleSubmit}>
              <label>
                Порода
                <input
                  name="sellBreed"
                  required
                  maxLength={80}
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                />
              </label>
              <label>
                Ціна, грн
                <input
                  name="sellPrice"
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000000}
                  step={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </label>
              <label>
                Область
                <select
                  name="sellRegion"
                  required
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="">Оберіть</option>
                  {REGIONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label>
                Телефон або Telegram
                <input
                  name="sellContact"
                  required
                  minLength={5}
                  maxLength={100}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
                <small>Цей контакт зможуть побачити гості сайту.</small>
              </label>
              <label>
                Опис (за бажанням)
                <textarea
                  name="sellDescription"
                  rows={3}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>
              <button type="submit" className="sell-primary" disabled={busy}>
                {busy ? "Зберігаю..." : "Виставити на продаж"}
              </button>
            </form>
          )}

          {message && (
            <p className="sell-error" role="alert">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
