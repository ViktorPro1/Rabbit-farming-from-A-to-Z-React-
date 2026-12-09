// Додано (майданчик, крок 3): публічна сторінка оголошень про продаж кролів
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import { logError } from "../../lib/logError";
import { calcAgeLabel } from "../../utils/calcAge";
import { PHOTO_BUCKET, thumbPathOf } from "../../utils/photoStorage";
import "./Market.css";

interface Listing {
  id: string;
  breed: string;
  gender: "male" | "female";
  birth_date: string | null;
  photo_path: string | null;
  price: number;
  region: string;
  description: string;
}

// посилання на фото живе годину
const URL_TTL_SEC = 60 * 60;

const genderLabel = (g: Listing["gender"]) =>
  g === "female" ? "Самка" : "Самець";

function ListingCard({ item, thumb }: { item: Listing; thumb?: string }) {
  const [open, setOpen] = useState(false);
  const [fullUrl, setFullUrl] = useState("");
  const [contact, setContact] = useState("");
  const [error, setError] = useState("");

  async function toggle() {
    setOpen((v) => !v);
    // велике фото вантажимо лише після відкриття (економія трафіку)
    if (!open && item.photo_path && !fullUrl) {
      const { data, error } = await supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUrl(item.photo_path, URL_TTL_SEC);
      if (error) logError("Market.fullPhoto", error);
      else setFullUrl(data.signedUrl);
    }
  }

  async function showContact() {
    setError("");
    const { data, error } = await supabase.rpc("get_listing_contact", {
      listing_id: item.id,
    });
    if (error || !data) {
      if (error) logError("Market.contact", error);
      setError("Не вдалося отримати контакт. Можливо, оголошення вже зняте.");
      return;
    }
    setContact(data as string);
  }

  // номер телефону робимо клікабельним
  const phone = /^\+?[\d\s()-]{9,}$/.test(contact)
    ? contact.replace(/[^\d+]/g, "")
    : "";

  return (
    <article className={`market-card ${open ? "market-card--open" : ""}`}>
      <div className="market-photo">
        {(open && fullUrl) || thumb ? (
          <img
            src={open && fullUrl ? fullUrl : thumb}
            alt={`${item.breed}, ${genderLabel(item.gender)}`}
            loading="lazy"
          />
        ) : (
          <span>Без фото</span>
        )}
        <strong className="market-price">
          {item.price.toLocaleString("uk-UA")} грн
        </strong>
      </div>
      <div className="market-info">
        <h2>{item.breed}</h2>
        <p className="market-meta">
          {genderLabel(item.gender)}
          {item.birth_date && ` · ${calcAgeLabel(item.birth_date)}`}
        </p>
        <p className="market-region">{item.region}</p>

        {open && (
          <>
            {item.description && (
              <p className="market-desc">{item.description}</p>
            )}
            {contact ? (
              <p className="market-contact">
                {phone ? <a href={`tel:${phone}`}>{contact}</a> : contact}
              </p>
            ) : (
              <button
                type="button"
                className="market-btn market-btn--solid"
                onClick={showContact}
              >
                Показати контакт
              </button>
            )}
            {error && <p role="alert">{error}</p>}
          </>
        )}
        <button
          type="button"
          className="market-btn"
          onClick={toggle}
          aria-expanded={open}
        >
          {open ? "Згорнути" : "Детальніше"}
        </button>
      </div>
    </article>
  );
}

export default function Market({ session }: { session: Session | null }) {
  const [items, setItems] = useState<Listing[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [breed, setBreed] = useState("");
  const [region, setRegion] = useState("");
  const [gender, setGender] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      // колонку contact не читаємо: вона видається лише по кнопці
      const { data, error } = await supabase
        .from("market_listings")
        .select(
          "id, breed, gender, birth_date, photo_path, price, region, description",
        )
        .eq("status", "active")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false })
        .limit(100);

      if (cancelled) return;
      if (error) {
        logError("Market.load", error);
        setState("error");
        return;
      }
      const rows = (data ?? []) as Listing[];
      setItems(rows);
      setState("ready");

      const paths = rows.flatMap((r) =>
        r.photo_path ? [thumbPathOf(r.photo_path)] : [],
      );
      if (!paths.length) return;
      const signed = await supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUrls(paths, URL_TTL_SEC);
      if (cancelled) return;
      if (signed.error) {
        logError("Market.thumbs", signed.error);
        return;
      }
      setThumbs(
        Object.fromEntries(
          signed.data.flatMap((s) =>
            s.path && s.signedUrl ? [[s.path, s.signedUrl]] : [],
          ),
        ),
      );
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const options = (key: "breed" | "region") =>
    [...new Set(items.map((i) => i[key]))].sort((a, b) =>
      a.localeCompare(b, "uk"),
    );

  const visible = items.filter(
    (i) =>
      (!breed || i.breed === breed) &&
      (!region || i.region === region) &&
      (!gender || i.gender === gender),
  );

  return (
    <main className="market-page">
      <header className="market-hero">
        <span>Ярмарок кролівників</span>
        <h1>Кролі на продаж</h1>
        <p>
          Угоду Ви укладаєте напряму з продавцем. Платформа не приймає оплату.
        </p>
      </header>

      <div className="market-filters">
        <select
          name="marketBreed"
          aria-label="Порода"
          value={breed}
          onChange={(e) => setBreed(e.target.value)}
        >
          <option value="">Усі породи</option>
          {options("breed").map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          name="marketRegion"
          aria-label="Область"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          <option value="">Уся Україна</option>
          {options("region").map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          name="marketGender"
          aria-label="Стать"
          value={gender}
          onChange={(e) => setGender(e.target.value)}
        >
          <option value="">Будь-яка стать</option>
          <option value="female">Самки</option>
          <option value="male">Самці</option>
        </select>
      </div>

      {state === "loading" && <p className="market-note">Завантаження...</p>}
      {state === "error" && (
        <p className="market-note" role="alert">
          Не вдалося завантажити оголошення. Спробуйте пізніше.
        </p>
      )}
      {state === "ready" && visible.length === 0 && (
        <p className="market-note">
          {items.length
            ? "За такими умовами оголошень немає."
            : "Оголошень поки немає."}
        </p>
      )}

      <div className="market-grid">
        {visible.map((item) => (
          <ListingCard
            key={item.id}
            item={item}
            thumb={
              item.photo_path ? thumbs[thumbPathOf(item.photo_path)] : undefined
            }
          />
        ))}
      </div>

      {/* лід-магніт для гостей */}
      {!session && (
        <aside className="market-promo">
          <h2>Хочете продавати своїх кроликів?</h2>
          <p>
            Облік господарства та розміщення оголошень входять у платну
            підписку.
          </p>
          <Link to="/subscription">Дізнатися про підписку</Link>
        </aside>
      )}
    </main>
  );
}
