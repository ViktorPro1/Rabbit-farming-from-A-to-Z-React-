// Додано (майданчик, крок 5): модерація оголошень ярмарку
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";
import { logError } from "../../../../lib/logError";
import { PHOTO_BUCKET, thumbPathOf } from "../../../../utils/photoStorage";
import { AccordionSection } from "../AccordionSection/AccordionSection";
import "./MarketSection.css";

interface Row {
  id: string;
  breed: string;
  price: number;
  region: string;
  description: string;
  photo_path: string | null;
  status: "active" | "sold" | "hidden";
  created_at: string;
  expires_at: string;
}

function statusLabel(r: Row): string {
  if (r.status === "hidden") return "Приховане";
  if (r.status === "sold") return "Продано";
  return new Date(r.expires_at) > new Date() ? "Активне" : "Прострочене";
}

export function MarketSection() {
  const [rows, setRows] = useState<Row[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [contacts, setContacts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  // зміна лічильника перечитує список після дій
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const { data, error } = await supabase
          .from("market_listings")
          .select(
            "id, breed, price, region, description, photo_path, status, created_at, expires_at",
          )
          .order("created_at", { ascending: false })
          .limit(200);
        if (error) throw error;
        if (cancelled) return;
        const list = (data ?? []) as Row[];
        setRows(list);

        // фото доступні лише для активних оголошень (правило сховища)
        const paths = list.flatMap((r) =>
          r.photo_path && statusLabel(r) === "Активне"
            ? [thumbPathOf(r.photo_path)]
            : [],
        );
        if (!paths.length) return;
        const signed = await supabase.storage
          .from(PHOTO_BUCKET)
          .createSignedUrls(paths, 3600);
        if (signed.error) throw signed.error;
        if (cancelled) return;
        setThumbs(
          Object.fromEntries(
            signed.data.flatMap((s) =>
              s.path && s.signedUrl ? [[s.path, s.signedUrl]] : [],
            ),
          ),
        );
      } catch (err) {
        logError("MarketSection.load", err);
        if (!cancelled) setMessage("Не вдалося завантажити оголошення.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [version]);

  async function changeRow(id: string, action: "hidden" | "active" | "delete") {
    if (
      action === "delete" &&
      !window.confirm("Видалити оголошення назавжди?")
    ) {
      return;
    }
    setBusy(true);
    setMessage("");
    const table = supabase.from("market_listings");
    const { error } =
      action === "delete"
        ? await table.delete().eq("id", id)
        : await table.update({ status: action }).eq("id", id);
    setBusy(false);
    if (error) {
      logError("MarketSection.change", error);
      setMessage("Не вдалося виконати дію.");
      return;
    }
    setVersion((v) => v + 1);
  }

  async function showContact(id: string) {
    const { data, error } = await supabase.rpc("get_listing_contact", {
      listing_id: id,
    });
    if (error) {
      logError("MarketSection.contact", error);
      setMessage("Не вдалося отримати контакт.");
      return;
    }
    setContacts((prev) => ({ ...prev, [id]: data as string }));
  }

  return (
    <AccordionSection
      title={
        <>
          Ярмарок <span className="admin-count">{rows.length}</span>
        </>
      }
    >
      {message && (
        <p className="admin-error" role="alert">
          {message}
        </p>
      )}
      {rows.length === 0 && <p>Оголошень немає.</p>}
      <ul className="adm-market">
        {rows.map((r) => {
          const thumb = r.photo_path
            ? thumbs[thumbPathOf(r.photo_path)]
            : undefined;
          return (
            <li key={r.id} className={`adm-market-item is-${r.status}`}>
              {thumb && <img src={thumb} alt="" loading="lazy" />}
              <div>
                <strong>
                  {r.breed}, {r.price} грн
                </strong>
                <p>
                  {r.region} · {statusLabel(r)} ·{" "}
                  {new Date(r.created_at).toLocaleDateString("uk-UA")}
                </p>
                {r.description && <p>{r.description}</p>}
                {contacts[r.id] && <p>Контакт: {contacts[r.id]}</p>}
                <div className="adm-market-actions">
                  <button type="button" onClick={() => showContact(r.id)}>
                    Контакт
                  </button>
                  {r.status === "active" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => changeRow(r.id, "hidden")}
                    >
                      Приховати
                    </button>
                  )}
                  {r.status === "hidden" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => changeRow(r.id, "active")}
                    >
                      Повернути
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => changeRow(r.id, "delete")}
                  >
                    Видалити
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </AccordionSection>
  );
}
