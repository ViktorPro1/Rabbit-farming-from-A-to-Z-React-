import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import type { Rabbit } from "../RabbitRegistry/types";
import {
  BREED_GROUPS,
  RESULT_LABELS,
  fullMonths,
  grade,
  guessBreedGroup,
  scoreLabel,
  type BreedGroup,
  type Result,
  type Score,
} from "./gradeCalc";
import "./MyGrading.css";

interface Props {
  session: Session;
}

interface Grading {
  id: string;
  rabbit_name: string | null;
  graded_at: string;
  age_months: number;
  live_weight_kg: number | null;
  result: Result;
  preliminary: boolean;
  notes: string | null;
}

// Сьогоднішня дата за Києвом у форматі РРРР-ММ-ДД
const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Kyiv" });

const toScore = (v: string) => (v === "" ? null : (Number(v) as Score));
const toNumber = (v: string) => {
  const n = Number(v.replace(",", "."));
  return v.trim() === "" || !Number.isFinite(n) ? null : n;
};

export default function MyGrading({ session }: Props) {
  const navigate = useNavigate();
  const [rabbits, setRabbits] = useState<Rabbit[]>([]);
  const [history, setHistory] = useState<Grading[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [rabbitId, setRabbitId] = useState("");
  const [date, setDate] = useState(today());
  const [group, setGroup] = useState<BreedGroup | "">("");
  const [purebred, setPurebred] = useState(false);
  const [weight, setWeight] = useState("");
  const [defects, setDefects] = useState<0 | 1 | 2>(0);
  const [hasVada, setHasVada] = useState(false);
  const [fur, setFur] = useState("");
  const [color, setColor] = useState("");
  const [down, setDown] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      supabase
        .from("rabbits")
        .select("*")
        .eq("user_id", session.user.id)
        .eq("is_active", true)
        .order("name"),
      supabase
        .from("rabbit_gradings")
        .select("*")
        .eq("user_id", session.user.id)
        .order("graded_at", { ascending: false })
        .order("created_at", { ascending: false }),
    ]).then(([r, g]) => {
      if (cancelled) return;
      if (r.error || g.error) {
        console.error(
          "Не вдалося завантажити бонітування:",
          r.error || g.error,
        );
        setError("Не вдалося завантажити дані");
      }
      setRabbits((r.data || []) as Rabbit[]);
      setHistory((g.data || []) as Grading[]);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [session.user.id]);

  const rabbit = rabbits.find((r) => r.id === rabbitId);
  const age = rabbit ? fullMonths(rabbit.birth_date, date) : null;
  const isDown = group === "down";
  const gradable = !!rabbit && age !== null && age >= 2;

  const input = gradable
    ? {
        group: group || null,
        ageMonths: age,
        gender: rabbit.gender,
        purebred: purebred && !!group,
        weightKg: toNumber(weight),
        bodyDefects: defects,
        hasVada,
        fur: isDown ? null : toScore(fur),
        color: age >= 4 ? toScore(color) : null,
        downGrams: isDown ? toNumber(down) : null,
      }
    : null;
  const preview = input ? grade(input) : null;

  const resetForm = () => {
    setPurebred(false);
    setWeight("");
    setDefects(0);
    setHasVada(false);
    setFur("");
    setColor("");
    setDown("");
    setNotes("");
  };

  const selectRabbit = (id: string) => {
    const next = rabbits.find((r) => r.id === id);
    resetForm();
    setMessage("");
    setRabbitId(id);
    setGroup(next ? (guessBreedGroup(next.breed || "") ?? "") : "");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rabbit || !input || !preview) return;
    setSaving(true);
    setError("");
    setMessage("");
    const { data, error: insertError } = await supabase
      .from("rabbit_gradings")
      .insert({
        user_id: session.user.id,
        rabbit_id: rabbit.id,
        rabbit_name: rabbit.name,
        graded_at: date,
        age_months: input.ageMonths,
        breed_group: input.group,
        purebred: input.purebred,
        live_weight_kg: input.weightKg || null,
        body_defects: input.bodyDefects,
        has_vada: input.hasVada,
        fur_score: input.fur,
        color_score: input.color,
        down_grams:
          input.downGrams === null ? null : Math.round(input.downGrams),
        result: preview.result,
        preliminary: preview.missing.length > 0,
        notes: notes.trim() || null,
      })
      .select()
      .single();
    setSaving(false);
    if (insertError) {
      console.error("Не вдалося зберегти оцінку:", insertError);
      setError("Не вдалося зберегти оцінку");
      return;
    }
    setHistory((prev) =>
      [data as Grading, ...prev].sort((a, b) =>
        b.graded_at.localeCompare(a.graded_at),
      ),
    );
    setMessage(`Збережено: ${rabbit.name}`);
    setRabbitId("");
    setGroup("");
    resetForm();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Видалити цю оцінку?")) return;
    const { error: deleteError } = await supabase
      .from("rabbit_gradings")
      .delete()
      .eq("id", id);
    if (deleteError) {
      console.error("Не вдалося видалити оцінку:", deleteError);
      setError("Не вдалося видалити оцінку");
      return;
    }
    setHistory((prev) => prev.filter((g) => g.id !== id));
  };

  const scoreSelect = (
    // Додано name: з нього складаються id та name поля
    name: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    hints: string[],
  ) => (
    <label>
      {label}
      <select
        id={`grading-${name}`}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">не оцінено</option>
        {[4, 3, 2, 1, 0].map((s, i) => (
          <option key={s} value={s}>
            {scoreLabel(s)}
            {hints[i] ? ` — ${hints[i]}` : ""}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="grading-page">
      <div className="grading-header">
        <div>
          <h1>Бонітування</h1>
          <p>
            Оцінка кролів із вашого реєстру.{" "}
            <Link to="/bonitation">Як оцінювати</Link>
          </p>
        </div>
        {/* Замінено «Назад» на «Мої кролики», як на інших сторінках кабінету */}
        <button className="grading-back" onClick={() => navigate("/registry")}>
          ⬅ Мої кролики
        </button>
      </div>

      {error && <p className="grading-alert">{error}</p>}
      {message && <p className="grading-success">{message}</p>}

      <form className="grading-card" onSubmit={save}>
        <div className="grading-fields">
          <label>
            Кріль
            <select
              id="grading-rabbit"
              name="rabbit"
              value={rabbitId}
              onChange={(e) => selectRabbit(e.target.value)}
            >
              <option value="">оберіть</option>
              {rabbits.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                  {r.cage_number ? `, клітка ${r.cage_number}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Дата оцінки
            <input
              id="grading-date"
              name="date"
              type="date"
              value={date}
              max={today()}
              required
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>

        {rabbit && age === null && (
          <p className="grading-alert">
            Вкажіть у картці кроля дату народження, не пізнішу за дату оцінки.
          </p>
        )}
        {rabbit && age !== null && age < 2 && (
          <p className="grading-alert">
            Бонітують із 2 місяців. Зараз повних місяців: {age}.
          </p>
        )}

        {gradable && (
          <>
            <p className="grading-info">
              Повних місяців: {age}. Порода в картці:{" "}
              {rabbit.breed || "не вказана"}.
            </p>
            <div className="grading-fields">
              <label>
                Група порід для норм
                <select
                  id="grading-breed-group"
                  name="breed-group"
                  value={group}
                  onChange={(e) => setGroup(e.target.value as BreedGroup | "")}
                >
                  <option value="">помісь або інша порода</option>
                  {Object.entries(BREED_GROUPS).map(([key, name]) => (
                    <option key={key} value={key}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Жива маса, кг
                <input
                  type="number"
                  id="grading-weight"
                  name="weight"
                  step="0.01"
                  min="0.1"
                  max="20"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </label>
              <label>
                Недоліки будови тіла
                <select
                  id="grading-body-defects"
                  name="body-defects"
                  value={defects}
                  onChange={(e) =>
                    setDefects(Number(e.target.value) as 0 | 1 | 2)
                  }
                >
                  <option value={0}>немає</option>
                  <option value={1}>один</option>
                  <option value={2}>два або більше</option>
                </select>
              </label>
              {!isDown &&
                scoreSelect("fur", "Густота хутра", fur, setFur, [
                  "шкіри майже не видно",
                  "видно до 2 мм²",
                  "видно 2–4 мм²",
                  "видно 4–6 мм²",
                  "рідше",
                ])}
              {age >= 4 &&
                scoreSelect("color", "Забарвлення", color, setColor, [])}
              {isDown && (
                <label>
                  {age < 10 ? "Пух за перші два збори, г" : "Пух за рік, г"}
                  <input
                    type="number"
                    min="0"
                    step="1"
                    id="grading-down"
                    name="down"
                    value={down}
                    onChange={(e) => setDown(e.target.value)}
                  />
                </label>
              )}
            </div>

            <label className="grading-check">
              <input
                type="checkbox"
                id="grading-purebred"
                name="purebred"
                checked={purebred && !!group}
                disabled={!group}
                onChange={(e) => setPurebred(e.target.checked)}
              />
              Чистопородний (підтверджено племінними записами)
            </label>
            <label className="grading-check">
              <input
                type="checkbox"
                id="grading-vada"
                name="vada"
                checked={hasVada}
                onChange={(e) => setHasVada(e.target.checked)}
              />
              Є вада будови тіла (горбата чи провисла спина, криві кінцівки
              тощо)
            </label>

            <label>
              Примітка
              <input
                type="text"
                maxLength={300}
                id="grading-notes"
                name="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>

            {preview && (
              <div className={`grading-result grading-${preview.result}`}>
                <span>
                  {preview.missing.length ? "Попередній клас" : "Клас"}
                </span>
                <strong>{RESULT_LABELS[preview.result]}</strong>
                <ul>
                  {preview.details.map((d) => (
                    <li key={d.label}>
                      {d.label}: {d.value}
                    </li>
                  ))}
                </ul>
                {preview.missing.length > 0 && (
                  <p>Не враховано: {preview.missing.join(", ")}.</p>
                )}
              </div>
            )}

            <button className="grading-save" type="submit" disabled={saving}>
              {saving ? "Зберігаю..." : "Зберегти оцінку"}
            </button>
          </>
        )}
      </form>

      <section className="grading-card">
        <h2>Історія оцінок</h2>
        {loading && <p className="grading-info">Завантаження...</p>}
        {!loading && history.length === 0 && (
          <p className="grading-info">Оцінок ще немає.</p>
        )}
        {history.map((g) => (
          <div key={g.id} className="grading-row">
            <div>
              <strong>{g.rabbit_name || "Без імені"}</strong>
              <span>
                {g.graded_at.split("-").reverse().join(".")}, {g.age_months}{" "}
                міс.
                {g.live_weight_kg
                  ? `, ${Number(g.live_weight_kg).toLocaleString("uk-UA")} кг`
                  : ""}
              </span>
              {g.notes && <span>{g.notes}</span>}
            </div>
            <span className={`grading-badge grading-${g.result}`}>
              {RESULT_LABELS[g.result]}
              {g.preliminary ? " (попередньо)" : ""}
            </span>
            <button
              type="button"
              className="grading-delete"
              onClick={() => remove(g.id)}
            >
              Видалити
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
