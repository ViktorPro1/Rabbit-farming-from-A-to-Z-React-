import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import { buildReport, buildStock, type ReportData } from "./report24Calc";
// Додано: той самий підрахунок голів у клітках, що й на сторінці «Зважування»
import { computeHeadsByFattening } from "../Weighing/heads";
import "./Report24sg.css";

interface Props {
  session: Session;
}

const MONTHS = [
  "Січень",
  "Лютий",
  "Березень",
  "Квітень",
  "Травень",
  "Червень",
  "Липень",
  "Серпень",
  "Вересень",
  "Жовтень",
  "Листопад",
  "Грудень",
];

const LAST_ROW = 9999;

// Сьогоднішня дата за Києвом у форматі РРРР-ММ-ДД
const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Kyiv" });

async function loadData(userId: string) {
  const own = (table: string, columns = "*") =>
    supabase
      .from(table)
      .select(columns)
      .eq("user_id", userId)
      .range(0, LAST_ROW);

  const [
    fattening,
    sales,
    registry,
    quarantine,
    paddock,
    matings,
    deaths,
    weighings,
  ] = await Promise.all([
    own("fattening"),
    own("sales"),
    own("rabbits", "id, is_active, archive_reason, archive_date"),
    own("quarantine"),
    own("paddock_litters"),
    own("matings", "id"),
    own("fattening_deaths"),
    // Додано: зважування для приросту та маси
    own("weighings"),
  ]);

  const failed = [
    fattening,
    sales,
    registry,
    quarantine,
    paddock,
    matings,
    weighings,
  ].find((r) => r.error);
  if (failed) throw failed.error;

  const ids = ((matings.data || []) as unknown as { id: string }[]).map(
    (m) => m.id,
  );
  const litters = ids.length
    ? await supabase
        .from("litters")
        .select("*")
        .in("mating_id", ids)
        .range(0, LAST_ROW)
    : { data: [], error: null };
  if (litters.error) throw litters.error;

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const cages = (fattening.data || []) as any[];
  const data: ReportData = {
    litters: [...(litters.data || []), ...((paddock.data || []) as any[])],
    slaughtered: cages.filter((c) => !c.is_active && c.slaughtered_at),
    activeFattening: cages.filter((c) => c.is_active),
    sales: (sales.data || []) as any[],
    registry: (registry.data || []) as any[],
    quarantine: (quarantine.data || []) as any[],
    deaths: (deaths.data || []) as any[],
    weighings: (weighings.data || []) as any[],
    cages,
    headsByFattening: computeHeadsByFattening(cages),
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  // Без журналу падежу решта зведення працює, але про це треба сказати
  return { data, deathsMissing: !!deaths.error };
}

export default function Report24sg({ session }: Props) {
  const navigate = useNavigate();
  const now = today();
  const [year, setYear] = useState(Number(now.slice(0, 4)));
  // 0 = увесь рік
  const [month, setMonth] = useState(Number(now.slice(5, 7)));
  const [data, setData] = useState<ReportData | null>(null);
  const [deathsMissing, setDeathsMissing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadData(session.user.id)
      .then((res) => {
        if (cancelled) return;
        setData(res.data);
        setDeathsMissing(res.deathsMissing);
      })
      .catch((err) => {
        console.error("Не вдалося завантажити зведення 24-сг:", err);
        if (!cancelled) setError("Не вдалося завантажити дані");
      });
    return () => {
      cancelled = true;
    };
  }, [session.user.id]);

  const period = month
    ? `${year}-${String(month).padStart(2, "0")}`
    : String(year);
  const report = data ? buildReport(data, period) : null;
  const isCurrent = now.startsWith(period);
  const stock = data && isCurrent ? buildStock(data, now) : null;
  const currentYear = Number(now.slice(0, 4));
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  type Mass = { kg: number; heads: number; fromWeighing?: number };

  // Маса з поясненням, для скількох голів її вказано
  const weight = (w: Mass, total: number) =>
    w.heads === 0
      ? { value: "—", note: "масу не вказано" }
      : {
          value: `${w.kg.toLocaleString("uk-UA", { maximumFractionDigits: 3 })} кг`,
          note: [
            w.heads < total ? `відома для ${w.heads} із ${total} гол.` : "",
            w.fromWeighing ? `за зважуваннями: ${w.fromWeighing} гол.` : "",
          ]
            .filter(Boolean)
            .join(", "),
        };

  const row = (label: string, value: string | number, note = "") => (
    <div className="report24-row">
      <div>
        <span className="report24-label">{label}</span>
        {note && <span className="report24-note">{note}</span>}
      </div>
      <strong className="report24-value">{value}</strong>
    </div>
  );

  const massRow = (label: string, w: Mass, total: number) => {
    const { value, note } = weight(w, total);
    return row(label, value, note);
  };

  return (
    <div className="report24-page">
      <div className="report24-header">
        <div>
          <h1>Зведення 24-сг</h1>
          <p>Показники по кролях із ваших записів</p>
        </div>
        {/* Замінено «Назад» на «Мої кролики», як на інших сторінках кабінету */}
        <button className="report24-back" onClick={() => navigate("/registry")}>
          ⬅ Мої кролики
        </button>
      </div>

      <div className="report24-controls">
        <label>
          Місяць
          {/* Додано id та name: інакше браузер показує зауваження щодо поля */}
          <select
            id="report24-month"
            name="month"
            value={month}
            onChange={(e) => setMonth(+e.target.value)}
          >
            <option value={0}>Увесь рік</option>
            {MONTHS.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Рік
          <select
            id="report24-year"
            name="year"
            value={year}
            onChange={(e) => setYear(+e.target.value)}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="report24-alert">{error}</p>}
      {!error && !report && <p className="report24-empty">Завантаження...</p>}
      {deathsMissing && (
        <p className="report24-alert">
          Журнал падежу відгодівлі недоступний, тому ці голови не враховані.
        </p>
      )}

      {report && (
        <div className="report24-grid">
          <section className="report24-card">
            <h2>Приплід</h2>
            {row("Народжено, гол.", report.born)}
            {row("З них живих", report.alive)}
            {row("Мертвих в окролах", report.bornDead)}
            {row("Жива маса приплоду", "—", "на сайті не записується")}
          </section>

          <section className="report24-card">
            <h2>Забій</h2>
            {row("Забито, гол.", report.slaughtered)}
            {massRow("Жива маса", report.liveWeight, report.slaughtered)}
            {massRow("Маса тушок", report.carcassWeight, report.slaughtered)}
          </section>

          <section className="report24-card">
            <h2>Падіж</h2>
            {/* Замінено «Реєстр і карантин» на зрозуміліші рядки та додано разом */}
            {row(
              "Усього загинуло, гол.",
              report.diedFattening + report.diedOther,
            )}
            {row("З них у відгодівлі", report.diedFattening)}
            {row("З реєстру (архів) і карантину", report.diedOther)}
            {massRow(
              "Маса загиблих",
              report.diedWeight,
              report.diedFattening + report.diedOther,
            )}
            {report.diedUndated > 0 && (
              <p className="report24-empty">
                В архіві є загиблі без дати ({report.diedUndated}), вони не
                враховані.
              </p>
            )}
          </section>

          <section className="report24-card">
            <h2>Продаж і приріст</h2>
            {row("Продано живими, гол.", report.sold)}
            {/* Замінено риску на приріст за записами «Зважування» */}
            {report.gain.heads > 0
              ? row(
                  "Приріст за зважуваннями",
                  `${report.gain.kg.toLocaleString("uk-UA", { maximumFractionDigits: 3 })} кг`,
                  `${report.gain.heads} гол.; лише зважені кролі та клітки`,
                )
              : row(
                  "Приріст за зважуваннями",
                  "—",
                  "потрібні два зважування, друге в обраному періоді",
                )}
          </section>

          <section className="report24-card report24-card-wide">
            <h2>Поголів&apos;я на сьогодні</h2>
            {stock ? (
              <>
                {row("Реєстр", stock.registry)}
                {row("Карантин", stock.quarantine)}
                {row("Відгодівля", stock.fattening)}
                {row("Кроленята в гніздах", stock.nest, "ще не відлучені")}
                {row("Разом", stock.total)}
              </>
            ) : (
              <p className="report24-empty">
                Показується лише для поточного місяця або року.
              </p>
            )}
          </section>
        </div>
      )}

      <p className="report24-footnote">
        Це допоміжне зведення, а не офіційна форма. Форму № 24-сг подають
        юридичні особи та їхні підрозділи. Перед перенесенням перевірте цифри.
      </p>
    </div>
  );
}
