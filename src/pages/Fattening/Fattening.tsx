import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { QRCodeCanvas } from "qrcode.react";
import { supabase } from "../../lib/supabase";
import { todayKyiv, addDaysISO } from "../../utils/kyivDate";
// Додано: попередження про каренцію у вікні забою
import {
  getWithdrawalWarnings,
  type WithdrawalTreatment,
  type WithdrawalDose,
} from "../../utils/withdrawal";
import "./Fattening.css";

interface Props {
  session: Session;
}

interface FatteningCage {
  created_at: string;
  id: string;
  cage_number: string;
  males: number;
  females: number;
  unknown: number;
  breed: string;
  birth_year: string;
  birth_date: string;
  slaughter_date: string;
  notes: string;
}

// Додано: запис журналу падежу
interface DeathRecord {
  id: string;
  cage_number: string;
  males: number;
  females: number;
  unknown: number;
  died_at: string;
  weight_kg: number | null;
  cause: string | null;
}

const emptyForm = {
  cage_number: "",
  males: "",
  females: "",
  unknown: "",
  breed: "",
  birth_year: "",
  birth_date: "",
  slaughter_date: "",
  notes: "",
};

// Змінено: календарна арифметика й "сьогодні" за Києвом через kyivDate
// (раніше Date + toISOString давали UTC-дату).
function calcSlaughterDate(birthDate: string): string {
  if (!birthDate) return "";
  return addDaysISO(birthDate, 110);
}

function todayIso(): string {
  return todayKyiv();
}

export default function Fattening({ session }: Props) {
  const [cages, setCages] = useState<FatteningCage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [editingCage, setEditingCage] = useState<FatteningCage | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showNote, setShowNote] = useState(false);

  // Модалка забою
  const [slaughterCage, setSlaughterCage] = useState<FatteningCage | null>(
    null,
  );
  const [slaughterDate, setSlaughterDate] = useState(todayIso());
  const [slaughterSaving, setSlaughterSaving] = useState(false);
  const [slaughterError, setSlaughterError] = useState("");
  // Додано: лікування для перевірки каренції. null = ще завантажуються
  const [withdrawalData, setWithdrawalData] = useState<{
    treatments: WithdrawalTreatment[];
    doses: WithdrawalDose[];
  } | null>(null);
  const [withdrawalFailed, setWithdrawalFailed] = useState(false);
  // Змінено: забій тепер можна відмітити по штуках. Раніше модалка забою
  // деактивувала всю клітку, і одиночний забій відмітити було неможливо.
  // Поля заповнюються поточним складом клітки (повний забій — як і раніше
  // одним натисканням), а для одиночного забою достатньо вказати 1.
  const [slaughterMales, setSlaughterMales] = useState("");
  const [slaughterFemales, setSlaughterFemales] = useState("");
  const [slaughterUnknown, setSlaughterUnknown] = useState("");

  // Змінено: загальне повідомлення про помилку операцій поза формами
  // (завантаження, видалення, часткове збереження продажу чи переведення).
  // Раніше такі помилки ігнорувались, і користувач бачив хибний стан.
  const [pageError, setPageError] = useState("");

  // Додано: жива маса забитих (разом), кг
  const [slaughterWeight, setSlaughterWeight] = useState("");

  // Додано: падіж
  const [deathCage, setDeathCage] = useState<FatteningCage | null>(null);
  const [deathForm, setDeathForm] = useState({
    males: "",
    females: "",
    unknown: "",
    date: "",
    weight: "",
    cause: "",
  });
  const [deathSaving, setDeathSaving] = useState(false);
  const [deathError, setDeathError] = useState("");
  const [deaths, setDeaths] = useState<DeathRecord[]>([]);
  const [deathsError, setDeathsError] = useState("");
  const [showDeaths, setShowDeaths] = useState(false);
  const [showDeathNote, setShowDeathNote] = useState(false); // Додано

  // Модалка продажу
  const [sellCage, setSellCage] = useState<FatteningCage | null>(null);
  const [sellMales, setSellMales] = useState("");
  const [sellFemales, setSellFemales] = useState("");
  const [sellUnknown, setSellUnknown] = useState("");
  const [sellSaving, setSellSaving] = useState(false);
  const [sellError, setSellError] = useState("");

  // Модалка "На плем'я"
  const [breedCage, setBreedCage] = useState<FatteningCage | null>(null);
  const [breedName, setBreedName] = useState("");
  const [breedCageNumber, setBreedCageNumber] = useState("");
  const [breedNotes, setBreedNotes] = useState("");
  const [breedSaving, setBreedSaving] = useState(false);
  const [breedError, setBreedError] = useState("");
  const [breedGender, setBreedGender] = useState<"male" | "female">("female");

  const navigate = useNavigate();

  // Додано: журнал падежу. Помилка тут не заважає роботі з клітками
  async function fetchDeaths() {
    try {
      const { data, error } = await supabase
        .from("fattening_deaths")
        .select("*")
        .eq("user_id", session.user.id)
        .order("died_at", { ascending: false });
      if (error) throw error;
      setDeaths(data || []);
      setDeathsError("");
    } catch (err) {
      console.error("Не вдалося завантажити журнал падежу:", err);
      setDeathsError("Не вдалося завантажити журнал падежу");
    }
  }

  useEffect(() => {
    fetchDeaths();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.user.id]);

  useEffect(() => {
    supabase
      .from("fattening")
      .select("*")
      .eq("user_id", session.user.id)
      .eq("is_active", true)
      .order("cage_number", { ascending: true })
      .then(
        ({ data, error }) => {
          if (error) {
            // Змінено: помилка запиту більше не видається за порожній список
            console.error("Не вдалося завантажити клітки відгодівлі:", error);
            setPageError(
              "Не вдалося завантажити клітки відгодівлі. Оновіть сторінку",
            );
          } else {
            setCages(data || []);
          }
          setLoading(false);
        },
        (err) => {
          console.error("Не вдалося завантажити клітки відгодівлі:", err);
          setLoading(false);
        },
      );
  }, [session.user.id]);

  async function fetchCages() {
    const { data, error } = await supabase
      .from("fattening")
      .select("*")
      .eq("user_id", session.user.id)
      .eq("is_active", true)
      .order("cage_number", { ascending: true });
    if (error) {
      // Змінено: при помилці лишаємо поточний список (раніше він
      // очищався до порожнього, ніби клітки зникли)
      console.error("Не вдалося оновити список кліток відгодівлі:", error);
      setPageError(
        "Не вдалося оновити список кліток. Оновіть сторінку, щоб побачити актуальні дані",
      );
      return;
    }
    setCages(data || []);
  }

  async function handleAdd() {
    setSaving(true);
    setError("");
    setPageError("");
    const { error } = await supabase.from("fattening").insert({
      user_id: session.user.id,
      cage_number: form.cage_number,
      males: Number(form.males) || 0,
      females: Number(form.females) || 0,
      unknown: Number(form.unknown) || 0,
      breed: form.breed || null,
      birth_year: form.birth_year || null,
      birth_date: form.birth_date || null,
      slaughter_date: form.slaughter_date || null,
      notes: form.notes || null,
    });
    if (error) {
      setError("Помилка збереження");
    } else {
      setForm(emptyForm);
      setShowForm(false);
      fetchCages();
    }
    setSaving(false);
  }

  async function handleEdit() {
    if (!editingCage) return;
    setSaving(true);
    setError("");
    setPageError("");
    const { error } = await supabase
      .from("fattening")
      .update({
        cage_number: editingCage.cage_number,
        males: Number(editingCage.males) || 0,
        females: Number(editingCage.females) || 0,
        unknown: Number(editingCage.unknown) || 0,
        breed: editingCage.breed || null,
        birth_year: editingCage.birth_year || null,
        birth_date: editingCage.birth_date || null,
        slaughter_date: editingCage.slaughter_date || null,
        notes: editingCage.notes || null,
      })
      .eq("id", editingCage.id);
    if (error) {
      setError("Помилка збереження");
    } else {
      setEditingCage(null);
      fetchCages();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Видалити клітку?")) return;
    setPageError("");
    const { error } = await supabase
      .from("fattening")
      .update({ is_active: false })
      .eq("id", id);
    if (error) {
      // Змінено: раніше помилка ігнорувалась, і клітка мовчки лишалась
      console.error("Не вдалося видалити клітку відгодівлі:", error);
      setPageError("Не вдалося видалити клітку. Спробуйте ще раз");
      return;
    }
    fetchCages();
  }

  // Додано: дані беруться щоразу при відкритті вікна, щоб були свіжі
  async function loadWithdrawalData() {
    setWithdrawalData(null);
    setWithdrawalFailed(false);
    try {
      const [treatments, doses] = await Promise.all([
        supabase
          .from("treatments")
          .select(
            "id, cage_number, drug_name, date, duration_days, next_date, repeat_enabled, withdrawal_days",
          )
          .eq("user_id", session.user.id),
        supabase
          .from("treatment_doses")
          .select("treatment_id, given_date")
          .eq("user_id", session.user.id),
      ]);
      if (treatments.error || doses.error) {
        throw treatments.error || doses.error;
      }
      setWithdrawalData({
        treatments: treatments.data || [],
        doses: doses.data || [],
      });
    } catch (err) {
      console.error("Не вдалося перевірити каренцію:", err);
      setWithdrawalFailed(true);
    }
  }

  // Додано: текст про каренцію для клітки на вибрану дату забою
  function renderWithdrawalWarning(cageNumber: string) {
    if (withdrawalFailed) {
      return (
        <p className="fattening-error" role="alert">
          Не вдалося перевірити каренцію. Перегляньте журнал лікувань.
        </p>
      );
    }
    if (!withdrawalData) {
      return <p>Перевіряю каренцію...</p>;
    }
    const warnings = getWithdrawalWarnings(
      withdrawalData.treatments,
      withdrawalData.doses,
      cageNumber,
      slaughterDate || todayIso(),
    );
    if (warnings.length === 0) return null;
    return (
      <div className="fattening-error" role="alert">
        <strong>Увага, каренція:</strong>
        {warnings.map((w, i) => (
          <div key={i}>{w}</div>
        ))}
      </div>
    );
  }

  function openSlaughterModal(cage: FatteningCage) {
    setSlaughterCage(cage);
    loadWithdrawalData(); // Додано
    setSlaughterDate(todayIso());
    setSlaughterWeight(""); // Додано
    setSlaughterError("");
    // Змінено: початкові значення — увесь склад клітки (поведінка "забити
    // всю клітку" збережена за замовчуванням)
    setSlaughterMales(String(cage.males));
    setSlaughterFemales(String(cage.females));
    setSlaughterUnknown(String(cage.unknown));
    setPageError("");
  }

  function openSellModal(cage: FatteningCage) {
    setSellCage(cage);
    setPageError("");
    setSellMales("");
    setSellFemales("");
    setSellUnknown("");
    setSellError("");
  }

  async function handleSell() {
    if (!sellCage) return;
    const m = Number(sellMales) || 0;
    const f = Number(sellFemales) || 0;
    const u = Number(sellUnknown) || 0;

    if (m === 0 && f === 0 && u === 0) {
      setSellError("Вкажіть кількість проданих");
      return;
    }
    if (m > sellCage.males || f > sellCage.females || u > sellCage.unknown) {
      setSellError("Продано більше, ніж є в клітці");
      return;
    }

    setSellSaving(true);

    // 1. Записуємо факт продажу в окрему таблицю
    const { error: saleError } = await supabase.from("sales").insert({
      user_id: session.user.id,
      fattening_id: sellCage.id,
      cage_number: sellCage.cage_number,
      breed: sellCage.breed || null,
      males: m,
      females: f,
      unknown: u,
      sold_at: todayIso(),
    });

    if (saleError) {
      setSellError("Помилка збереження продажу");
      setSellSaving(false);
      return;
    }

    // 2. Оновлюємо залишок у клітці
    const newMales = sellCage.males - m;
    const newFemales = sellCage.females - f;
    const newUnknown = sellCage.unknown - u;
    const allSold = newMales === 0 && newFemales === 0 && newUnknown === 0;

    const cageUpdate = allSold
      ? { is_active: false }
      : { males: newMales, females: newFemales, unknown: newUnknown };
    const { error: cageError } = await supabase
      .from("fattening")
      .update(cageUpdate)
      .eq("id", sellCage.id);

    if (cageError) {
      // Змінено: раніше помилка ігнорувалась — продаж був записаний, а
      // клітка лишалась незмінною, і користувач про це не знав. Модалку
      // закриваємо, щоб повторне підтвердження не задублювало продаж.
      console.error("Не вдалося оновити залишок у клітці:", cageError);
      setPageError(
        "Продаж записано, але залишок у клітці не оновлено. Відредагуйте клітку вручну, щоб кількість збігалась",
      );
    }

    setSellCage(null);
    setSellSaving(false);
    fetchCages();
  }

  // Змінено: handleSlaughter переписано під забій по штуках. Раніше він
  // безумовно ставив is_active=false для всієї клітки (разом із
  // slaughtered_at), тому одиночний забій не можна було відмітити.
  // Тепер:
  //  - забито всіх, хто лишився, — як і раніше: клітка деактивується
  //    зі slaughtered_at;
  //  - забито частину — забиті відокремлюються в НОВИЙ неактивний рядок
  //    fattening зі slaughtered_at (саме такі рядки читає Statistics:
  //    is_active=false + slaughtered_at), а в активній клітці зменшується
  //    залишок. Нова таблиця і міграція не потрібні, Statistics.tsx
  //    лишається без змін.
  async function handleSlaughter() {
    if (!slaughterCage) return;
    const m = Number(slaughterMales) || 0;
    const f = Number(slaughterFemales) || 0;
    const u = Number(slaughterUnknown) || 0;

    if ([m, f, u].some((n) => n < 0 || !Number.isInteger(n))) {
      setSlaughterError("Кількість має бути цілим числом, не менше 0");
      return;
    }
    if (m === 0 && f === 0 && u === 0) {
      setSlaughterError("Вкажіть кількість забитих");
      return;
    }
    if (
      m > slaughterCage.males ||
      f > slaughterCage.females ||
      u > slaughterCage.unknown
    ) {
      setSlaughterError("Забито більше, ніж є в клітці");
      return;
    }

    // Додано: жива маса необов'язкова
    const liveWeight = slaughterWeight === "" ? null : Number(slaughterWeight);
    if (liveWeight !== null && !(liveWeight > 0)) {
      setSlaughterError("Жива маса має бути більшою за 0");
      return;
    }
    // Колонку передаємо лише коли масу вказано
    const weightPatch =
      liveWeight === null ? {} : { live_weight_kg: liveWeight };

    setSlaughterSaving(true);
    setSlaughterError("");

    const newMales = slaughterCage.males - m;
    const newFemales = slaughterCage.females - f;
    const newUnknown = slaughterCage.unknown - u;
    const allGone = newMales === 0 && newFemales === 0 && newUnknown === 0;

    if (allGone) {
      // Забито всіх, хто лишився: поведінка як і раніше (одним оновленням)
      const { error } = await supabase
        .from("fattening")
        .update({
          is_active: false,
          slaughtered_at: slaughterDate,
          ...weightPatch,
        })
        .eq("id", slaughterCage.id);
      if (error) {
        // Змінено: раніше модалка закривалась навіть при помилці збереження
        console.error("Не вдалося зберегти забій:", error);
        setSlaughterError("Помилка збереження забою. Спробуйте ще раз");
        setSlaughterSaving(false);
        return;
      }
    } else {
      // 1. Окремий неактивний рядок для забитих — його побачить Statistics.
      // Робимо першим: якщо не вдалося, нічого не змінено і повтор безпечний.
      const { error: splitError } = await supabase.from("fattening").insert({
        created_at: slaughterCage.created_at,
        user_id: session.user.id,
        cage_number: slaughterCage.cage_number,
        males: m,
        females: f,
        unknown: u,
        breed: slaughterCage.breed || null,
        birth_year: slaughterCage.birth_year || null,
        birth_date: slaughterCage.birth_date || null,
        slaughter_date: slaughterCage.slaughter_date || null,
        notes: slaughterCage.notes || null,
        is_active: false,
        slaughtered_at: slaughterDate,
        ...weightPatch,
      });
      if (splitError) {
        console.error("Не вдалося записати забій:", splitError);
        setSlaughterError("Помилка збереження забою. Спробуйте ще раз");
        setSlaughterSaving(false);
        return;
      }

      // 2. Зменшуємо залишок в активній клітці
      const { error: cageError } = await supabase
        .from("fattening")
        .update({ males: newMales, females: newFemales, unknown: newUnknown })
        .eq("id", slaughterCage.id);
      if (cageError) {
        // Забій уже записано, тому модалку закриваємо: повторне
        // підтвердження задублювало б забитих у статистиці.
        console.error("Не вдалося оновити залишок у клітці:", cageError);
        setPageError(
          "Забій записано, але залишок у клітці не оновлено. Відредагуйте клітку вручну, щоб кількість збігалась",
        );
      }
    }

    setSlaughterCage(null);
    setSlaughterSaving(false);
    fetchCages();
  }

  // Додано: падіж
  function openDeathModal(cage: FatteningCage) {
    setDeathCage(cage);
    setDeathForm({
      males: "",
      females: "",
      unknown: "",
      date: todayIso(),
      weight: "",
      cause: "",
    });
    setDeathError("");
    setPageError("");
  }

  async function handleDeath() {
    if (!deathCage) return;
    const m = Number(deathForm.males) || 0;
    const f = Number(deathForm.females) || 0;
    const u = Number(deathForm.unknown) || 0;
    const weight = deathForm.weight === "" ? null : Number(deathForm.weight);

    if ([m, f, u].some((n) => n < 0 || !Number.isInteger(n))) {
      setDeathError("Кількість має бути цілим числом, не менше 0");
      return;
    }
    if (m + f + u === 0) {
      setDeathError("Вкажіть кількість загиблих");
      return;
    }
    if (m > deathCage.males || f > deathCage.females || u > deathCage.unknown) {
      setDeathError("Більше, ніж є в клітці");
      return;
    }
    if (weight !== null && !(weight > 0)) {
      setDeathError("Маса має бути більшою за 0");
      return;
    }

    setDeathSaving(true);
    setDeathError("");

    // 1. Спочатку запис у журнал: якщо не вдалося, нічого не змінено
    const { error } = await supabase.from("fattening_deaths").insert({
      user_id: session.user.id,
      cage_number: deathCage.cage_number,
      males: m,
      females: f,
      unknown: u,
      died_at: deathForm.date || todayIso(),
      weight_kg: weight,
      cause: deathForm.cause.trim() || null,
    });
    if (error) {
      console.error("Не вдалося записати падіж:", error);
      setDeathError("Помилка збереження. Спробуйте ще раз");
      setDeathSaving(false);
      return;
    }

    // 2. Зменшуємо залишок. Якщо не лишилось нікого, клітка деактивується
    const males = deathCage.males - m;
    const females = deathCage.females - f;
    const unknown = deathCage.unknown - u;
    const { error: cageError } = await supabase
      .from("fattening")
      .update(
        males + females + unknown === 0
          ? { is_active: false }
          : { males, females, unknown },
      )
      .eq("id", deathCage.id);
    if (cageError) {
      console.error("Не вдалося оновити залишок у клітці:", cageError);
      setPageError(
        "Падіж записано, але залишок у клітці не оновлено. Відредагуйте клітку вручну",
      );
    }

    setDeathCage(null);
    setDeathSaving(false);
    fetchCages();
    fetchDeaths();
  }

  async function handleDeleteDeath(id: string) {
    if (
      !confirm("Видалити запис про падіж? Кількість у клітці не відновиться.")
    ) {
      return;
    }
    const { error } = await supabase
      .from("fattening_deaths")
      .delete()
      .eq("id", id);
    if (error) {
      console.error("Не вдалося видалити запис падежу:", error);
      setDeathsError("Не вдалося видалити запис");
      return;
    }
    fetchDeaths();
  }

  function openBreedModal(cage: FatteningCage) {
    setBreedCage(cage);
    setPageError("");
    setBreedName("");
    setBreedCageNumber(cage.cage_number);
    setBreedNotes("");
    setBreedError("");
    setBreedGender(cage.females > 0 ? "female" : "male");
  }

  async function handleBreed() {
    if (!breedCage) return;
    if (!breedName.trim()) {
      setBreedError("Вкажіть кличку кролика");
      return;
    }
    const available =
      breedGender === "female" ? breedCage.females : breedCage.males;
    if (available < 1) {
      setBreedError(
        breedGender === "female"
          ? "В клітці немає самиць"
          : "В клітці немає самців",
      );
      return;
    }

    setBreedSaving(true);

    const { error: insertError } = await supabase.from("rabbits").insert({
      user_id: session.user.id,
      name: breedName.trim(),
      breed: breedCage.breed || "",
      gender: breedGender,
      birth_date: breedCage.birth_date || "",
      cage_number: breedCageNumber.trim(),
      notes: breedNotes.trim(),
      is_active: true,
    });

    if (insertError) {
      setBreedError("Помилка збереження в реєстрі");
      setBreedSaving(false);
      return;
    }

    const newMales =
      breedGender === "male" ? breedCage.males - 1 : breedCage.males;
    const newFemales =
      breedGender === "female" ? breedCage.females - 1 : breedCage.females;
    const allGone =
      newMales === 0 && newFemales === 0 && breedCage.unknown === 0;

    const cageUpdate = allGone
      ? { is_active: false }
      : { males: newMales, females: newFemales };
    const { error: cageError } = await supabase
      .from("fattening")
      .update(cageUpdate)
      .eq("id", breedCage.id);

    if (cageError) {
      // Змінено: раніше помилка ігнорувалась — кролика вже додано в реєстр,
      // а клітка лишалась незмінною. Модалку закриваємо, щоб повторне
      // підтвердження не додало кролика вдруге.
      console.error("Не вдалося оновити залишок у клітці:", cageError);
      setPageError(
        "Кролика додано в реєстр, але залишок у клітці не оновлено. Відредагуйте клітку вручну, щоб кількість збігалась",
      );
    }

    setBreedCage(null);
    setBreedSaving(false);
    fetchCages();
  }

  function downloadQr(cage: FatteningCage) {
    const canvas = document.getElementById(
      `qr-fat-${cage.id}`,
    ) as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `qr-відгодівля-клітка-${cage.cage_number}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  const baseUrl = window.location.origin;
  const totalMales = cages.reduce((s, c) => s + (c.males || 0), 0);
  const totalFemales = cages.reduce((s, c) => s + (c.females || 0), 0);
  const totalUnknown = cages.reduce((s, c) => s + (c.unknown || 0), 0);
  const total = totalMales + totalFemales + totalUnknown;

  return (
    <div className="fattening-page">
      <div className="fattening-header">
        <h1>🥩 Відгодівля</h1>
        <button
          className="fattening-back-btn"
          onClick={() => navigate("/registry")}
        >
          ⬅ Мої кролики
        </button>
      </div>

      {pageError && <p className="fattening-error">{pageError}</p>}

      {/* Додано: журнал падежу */}
      {deathsError && <p className="fattening-error">{deathsError}</p>}
      {deaths.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <button
            type="button"
            className="fattening-cancel-btn"
            onClick={() => setShowDeaths(!showDeaths)}
          >
            Падіж: записів {deaths.length} {showDeaths ? "▲" : "▼"}
          </button>
          {showDeaths &&
            deaths.map((d) => (
              <p key={d.id} style={{ margin: "8px 0" }}>
                {new Date(d.died_at).toLocaleDateString("uk-UA")} · клітка{" "}
                {d.cage_number} · {d.males + d.females + d.unknown} гол.
                {d.weight_kg ? ` · ${d.weight_kg} кг` : ""}
                {d.cause ? ` · ${d.cause}` : ""}{" "}
                <button
                  type="button"
                  className="fattening-delete-btn"
                  onClick={() => handleDeleteDeath(d.id)}
                >
                  Видалити
                </button>
              </p>
            ))}
        </div>
      )}

      {/* Додано: МОДАЛКА ПАДЕЖУ */}
      {deathCage && (
        <div
          className="help-overlay"
          onClick={() => setDeathCage(null)}
          role="presentation"
        >
          <div
            className="help-modal"
            style={{ maxWidth: 380 }}
            onClick={(e) => e.stopPropagation()}
            role="presentation"
          >
            {/* Змінено: прибрано зайвий padding із глобального .help-modal-header (RabbitRegistry.css), щоб заголовок і хрестик не мали подвійних відступів усередині .help-modal. */}
            <div
              className="help-modal-header"
              style={{ padding: "0 0 0.75rem" }}
            >
              <h2>Падіж</h2>
              <button className="help-close" onClick={() => setDeathCage(null)}>
                ✕
              </button>
            </div>
            <p style={{ margin: "12px 0" }}>
              Клітка <strong>№ {deathCage.cage_number}</strong> · ♂{" "}
              {deathCage.males} · ♀ {deathCage.females}
              {deathCage.unknown > 0 ? ` · ? ${deathCage.unknown}` : ""}
            </p>
            <div
              className="fattening-form-grid"
              style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 16 }}
            >
              {(
                [
                  ["males", "Самців", deathCage.males],
                  ["females", "Самиць", deathCage.females],
                  ["unknown", "Стать невід.", deathCage.unknown],
                ] as const
              )
                .filter(([, , max]) => max > 0)
                .map(([key, label, max]) => (
                  <div className="fattening-form-field" key={key}>
                    <label htmlFor={`fattening-death-${key}`}>{label}</label>
                    <input
                      id={`fattening-death-${key}`}
                      type="number"
                      min={0}
                      max={max}
                      value={deathForm[key]}
                      onChange={(e) =>
                        setDeathForm({ ...deathForm, [key]: e.target.value })
                      }
                    />
                  </div>
                ))}
              <div className="fattening-form-field">
                <label htmlFor="fattening-death-date">Дата</label>
                <input
                  id="fattening-death-date"
                  type="date"
                  value={deathForm.date}
                  onChange={(e) =>
                    setDeathForm({ ...deathForm, date: e.target.value })
                  }
                />
              </div>
              {/* Змінено: додано fattening-form-full для непарної кількості статей, щоб «Маса разом, кг» не лишалася сама в лівій колонці. */}
              <div
                className={
                  [
                    deathCage.males,
                    deathCage.females,
                    deathCage.unknown,
                  ].filter((max) => max > 0).length %
                    2 ===
                  1
                    ? "fattening-form-field fattening-form-full"
                    : "fattening-form-field"
                }
              >
                <label htmlFor="fattening-death-weight">Маса разом, кг</label>
                <input
                  id="fattening-death-weight"
                  type="number"
                  min="0"
                  step="0.001"
                  value={deathForm.weight}
                  onChange={(e) =>
                    setDeathForm({ ...deathForm, weight: e.target.value })
                  }
                />
              </div>
              {/* Змінено: поле «Причина» перенесено всередину сітки з fattening-form-full для рівного оформлення. */}
              <div className="fattening-form-field fattening-form-full">
                <label htmlFor="fattening-death-cause">Причина</label>
                <input
                  id="fattening-death-cause"
                  type="text"
                  value={deathForm.cause}
                  onChange={(e) =>
                    setDeathForm({ ...deathForm, cause: e.target.value })
                  }
                />
              </div>
            </div>
            {deathError && <p className="fattening-error">{deathError}</p>}
            {/* Змінено: кнопки розтягнуто рівномірно на ширину модалки (flex: 1). */}
            <div className="fattening-edit-actions">
              <button
                className="fattening-cancel-btn"
                style={{ flex: 1 }}
                onClick={() => setDeathCage(null)}
              >
                Скасувати
              </button>
              <button
                className="fattening-save-btn"
                style={{ flex: 1 }}
                onClick={handleDeath}
                disabled={deathSaving}
              >
                {deathSaving ? "Збереження..." : "Зберегти"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛКА ЗАБОЮ */}
      {slaughterCage && (
        // Клік по фону закриває модалку — role="presentation" знімає
        // a11y-попередження про клік на невінтерактивному елементі;
        // закриття по Escape окремою функціональністю не реалізовано.
        <div
          className="help-overlay"
          onClick={() => setSlaughterCage(null)}
          role="presentation"
        >
          {/* Клік всередині модалки лише зупиняє спливання до фону —
              не самостійна інтерактивна дія. */}
          <div
            className="help-modal"
            style={{ maxWidth: 380 }}
            onClick={(e) => e.stopPropagation()}
            role="presentation"
          >
            <div className="help-modal-header">
              <h2>Підтвердити забій</h2>
              <button
                className="help-close"
                onClick={() => setSlaughterCage(null)}
              >
                ✕
              </button>
            </div>
            <p style={{ margin: "12px 0 8px" }}>
              Клітка <strong>№ {slaughterCage.cage_number}</strong>
              {slaughterCage.breed ? ` · ${slaughterCage.breed}` : ""}
            </p>
            {/* Змінено: додано вибір кількості забитих по статях (було: забій
                лише всієї клітки). Для одиночного забою вкажіть 1. */}
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--gray)",
                margin: "0 0 12px",
              }}
            >
              В наявності: ♂ {slaughterCage.males} · ♀ {slaughterCage.females}
              {slaughterCage.unknown > 0 ? ` · ? ${slaughterCage.unknown}` : ""}
              . Для одиночного забою вкажіть 1.
            </p>
            <div
              className="fattening-form-grid"
              style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 12 }}
            >
              <div className="fattening-form-field">
                <label htmlFor="fattening-slaughter-males">Забито самців</label>
                <input
                  id="fattening-slaughter-males"
                  type="number"
                  min={0}
                  max={slaughterCage.males}
                  value={slaughterMales}
                  onChange={(e) => setSlaughterMales(e.target.value)}
                />
              </div>
              <div className="fattening-form-field">
                <label htmlFor="fattening-slaughter-females">
                  Забито самиць
                </label>
                <input
                  id="fattening-slaughter-females"
                  type="number"
                  min={0}
                  max={slaughterCage.females}
                  value={slaughterFemales}
                  onChange={(e) => setSlaughterFemales(e.target.value)}
                />
              </div>
              {slaughterCage.unknown > 0 && (
                <div className="fattening-form-field">
                  <label htmlFor="fattening-slaughter-unknown">
                    Забито (стать невід.)
                  </label>
                  <input
                    id="fattening-slaughter-unknown"
                    type="number"
                    min={0}
                    max={slaughterCage.unknown}
                    value={slaughterUnknown}
                    onChange={(e) => setSlaughterUnknown(e.target.value)}
                  />
                </div>
              )}
            </div>
            <div className="fattening-form-field" style={{ marginBottom: 16 }}>
              <label htmlFor="fattening-slaughter-date">Дата забою</label>
              <input
                id="fattening-slaughter-date"
                type="date"
                value={slaughterDate}
                onChange={(e) => setSlaughterDate(e.target.value)}
              />
            </div>
            {/* Додано: жива маса забитих */}
            <div className="fattening-form-field" style={{ marginBottom: 16 }}>
              <label htmlFor="fattening-slaughter-weight">
                Жива маса забитих разом, кг (необов&apos;язково)
              </label>
              <input
                id="fattening-slaughter-weight"
                type="number"
                min="0"
                step="0.001"
                value={slaughterWeight}
                onChange={(e) => setSlaughterWeight(e.target.value)}
              />
            </div>
            {/* Додано: попередження про каренцію. Забій не блокується */}
            {renderWithdrawalWarning(slaughterCage.cage_number)}
            {slaughterError && (
              <p className="fattening-error">{slaughterError}</p>
            )}
            <div className="fattening-edit-actions">
              <button
                className="fattening-cancel-btn"
                onClick={() => setSlaughterCage(null)}
              >
                Скасувати
              </button>
              <button
                className="fattening-save-btn"
                onClick={handleSlaughter}
                disabled={slaughterSaving}
              >
                {slaughterSaving ? "Збереження..." : "✅ Підтвердити"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR MODAL */}
      {showQrModal && (
        <div
          className="help-overlay"
          onClick={() => setShowQrModal(false)}
          role="presentation"
        >
          <div
            className="help-modal qr-modal"
            onClick={(e) => e.stopPropagation()}
            role="presentation"
          >
            <div className="help-modal-header">
              <h2>QR-коди — Відгодівля</h2>
              <button
                className="help-close"
                onClick={() => setShowQrModal(false)}
              >
                ✕
              </button>
            </div>
            <p className="qr-modal-desc">
              Збережіть QR-код, роздрукуйте і прикріпіть на клітку. При
              скануванні відкриється паспорт клітки відгодівлі.
            </p>
            {cages.length === 0 ? (
              <p className="qr-modal-empty">Немає кліток у відгодівлі.</p>
            ) : (
              <div className="qr-grid">
                {cages.map((cage) => (
                  <div key={cage.id} className="qr-item">
                    <div className="qr-item-title">
                      Клітка № {cage.cage_number}
                    </div>
                    <div className="qr-item-name">
                      {cage.breed || "Відгодівля"}
                    </div>
                    <QRCodeCanvas
                      id={`qr-fat-${cage.id}`}
                      value={`${baseUrl}/fattening-public/${cage.id}`}
                      size={180}
                      bgColor="#fffef5"
                      fgColor="#27500A"
                      level="H"
                      marginSize={2}
                    />
                    <button
                      className="qr-download-btn"
                      onClick={() => downloadQr(cage)}
                    >
                      Зберегти PNG
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* МОДАЛКА ПРОДАЖУ */}
      {sellCage && (
        <div
          className="help-overlay"
          onClick={() => setSellCage(null)}
          role="presentation"
        >
          <div
            className="help-modal"
            style={{ maxWidth: 380 }}
            onClick={(e) => e.stopPropagation()}
            role="presentation"
          >
            <div className="help-modal-header">
              <h2>Продано з клітки</h2>
              <button className="help-close" onClick={() => setSellCage(null)}>
                ✕
              </button>
            </div>
            <p style={{ margin: "12px 0 8px" }}>
              Клітка <strong>№ {sellCage.cage_number}</strong>
              {sellCage.breed ? ` · ${sellCage.breed}` : ""}
            </p>
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--gray)",
                margin: "0 0 12px",
              }}
            >
              В наявності: ♂ {sellCage.males} · ♀ {sellCage.females}
              {sellCage.unknown > 0 ? ` · ? ${sellCage.unknown}` : ""}
            </p>
            <div
              className="fattening-form-grid"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <div className="fattening-form-field">
                <label htmlFor="fattening-sell-males">Продано самців</label>
                <input
                  id="fattening-sell-males"
                  type="number"
                  min={0}
                  max={sellCage.males}
                  value={sellMales}
                  onChange={(e) => setSellMales(e.target.value)}
                />
              </div>
              <div className="fattening-form-field">
                <label htmlFor="fattening-sell-females">Продано самиць</label>
                <input
                  id="fattening-sell-females"
                  type="number"
                  min={0}
                  max={sellCage.females}
                  value={sellFemales}
                  onChange={(e) => setSellFemales(e.target.value)}
                />
              </div>
              {sellCage.unknown > 0 && (
                <div className="fattening-form-field">
                  <label htmlFor="fattening-sell-unknown">
                    Продано (стать невід.)
                  </label>
                  <input
                    id="fattening-sell-unknown"
                    type="number"
                    min={0}
                    max={sellCage.unknown}
                    value={sellUnknown}
                    onChange={(e) => setSellUnknown(e.target.value)}
                  />
                </div>
              )}
            </div>
            {sellError && <p className="fattening-error">{sellError}</p>}
            <div className="fattening-edit-actions">
              <button
                className="fattening-cancel-btn"
                onClick={() => setSellCage(null)}
              >
                Скасувати
              </button>
              <button
                className="fattening-save-btn"
                onClick={handleSell}
                disabled={sellSaving}
              >
                {sellSaving ? "Збереження..." : "💰 Підтвердити"}
              </button>
            </div>
          </div>
        </div>
      )}

      {breedCage && (
        <div
          className="help-overlay"
          onClick={() => setBreedCage(null)}
          role="presentation"
        >
          <div
            className="help-modal"
            style={{ maxWidth: 380 }}
            onClick={(e) => e.stopPropagation()}
            role="presentation"
          >
            <div className="help-modal-header">
              <h2>Перевести на плем'я</h2>
              <button className="help-close" onClick={() => setBreedCage(null)}>
                ✕
              </button>
            </div>
            <p style={{ margin: "12px 0 8px" }}>
              Клітка <strong>№ {breedCage.cage_number}</strong>
              {breedCage.breed ? ` · ${breedCage.breed}` : ""} · В наявності: ♂{" "}
              {breedCage.males} · ♀ {breedCage.females}
            </p>
            <div className="fattening-form-field" style={{ marginBottom: 12 }}>
              <label htmlFor="fattening-breed-gender">Стать</label>
              <select
                id="fattening-breed-gender"
                value={breedGender}
                onChange={(e) =>
                  setBreedGender(e.target.value as "male" | "female")
                }
              >
                <option value="female">Самиця</option>
                <option value="male">Самець</option>
              </select>
            </div>
            <div className="fattening-form-field" style={{ marginBottom: 12 }}>
              <label htmlFor="fattening-breed-name">Кличка *</label>
              <input
                id="fattening-breed-name"
                type="text"
                value={breedName}
                onChange={(e) => setBreedName(e.target.value)}
              />
            </div>
            <div className="fattening-form-field" style={{ marginBottom: 12 }}>
              <label htmlFor="fattening-breed-cage-number">
                Номер клітки (в реєстрі)
              </label>
              <input
                id="fattening-breed-cage-number"
                type="text"
                value={breedCageNumber}
                onChange={(e) => setBreedCageNumber(e.target.value)}
              />
            </div>
            <div className="fattening-form-field" style={{ marginBottom: 16 }}>
              <label htmlFor="fattening-breed-notes">Нотатки</label>
              <input
                id="fattening-breed-notes"
                type="text"
                value={breedNotes}
                onChange={(e) => setBreedNotes(e.target.value)}
              />
            </div>
            {breedError && <p className="fattening-error">{breedError}</p>}
            <div className="fattening-edit-actions">
              <button
                className="fattening-cancel-btn"
                onClick={() => setBreedCage(null)}
              >
                Скасувати
              </button>
              <button
                className="fattening-save-btn"
                onClick={handleBreed}
                disabled={breedSaving}
              >
                {breedSaving ? "Збереження..." : "Перевести"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fattening-stats">
        <div className="fattening-stat">
          <span className="fattening-stat-value">{total}</span>
          <span className="fattening-stat-label">Всього</span>
        </div>
        <div className="fattening-stat male">
          <span className="fattening-stat-value">{totalMales}</span>
          <span className="fattening-stat-label">Самців</span>
        </div>
        <div className="fattening-stat female">
          <span className="fattening-stat-value">{totalFemales}</span>
          <span className="fattening-stat-label">Самиць</span>
        </div>
        {totalUnknown > 0 && (
          <div className="fattening-stat unknown">
            <span className="fattening-stat-value">{totalUnknown}</span>
            <span className="fattening-stat-label">Стать невід.</span>
          </div>
        )}
      </div>

      <div className="fattening-top-actions">
        <button
          className="fattening-add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "✕ Скасувати" : "+ Додати клітку"}
        </button>
        <button
          className="fattening-qr-btn"
          onClick={() => setShowQrModal(true)}
        >
          📷 QR-коди
        </button>
      </div>

      {/* ── Форма додавання ── */}
      {showForm && (
        <div className="fattening-form">
          <div className="fattening-form-grid">
            <input
              id="fattening-add-cage-number"
              name="cage_number"
              placeholder="Номер клітки *"
              value={form.cage_number}
              onChange={(e) =>
                setForm({ ...form, cage_number: e.target.value })
              }
            />
            <input
              id="fattening-add-breed"
              name="breed"
              placeholder="Порода"
              value={form.breed}
              onChange={(e) => setForm({ ...form, breed: e.target.value })}
            />
            <input
              id="fattening-add-birth-year"
              name="birth_year"
              placeholder="Рік народження"
              value={form.birth_year}
              onChange={(e) => setForm({ ...form, birth_year: e.target.value })}
            />
            <div></div>
            <div className="fattening-form-field">
              <label htmlFor="fattening-add-birth-date">Дата народження</label>
              <input
                id="fattening-add-birth-date"
                type="date"
                value={form.birth_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    birth_date: e.target.value,
                    slaughter_date: calcSlaughterDate(e.target.value),
                  })
                }
              />
            </div>
            <div className="fattening-form-field">
              <label htmlFor="fattening-add-slaughter-date">
                Планова дата забою (авто +110 днів)
              </label>
              <input
                id="fattening-add-slaughter-date"
                type="date"
                value={form.slaughter_date}
                onChange={(e) =>
                  setForm({ ...form, slaughter_date: e.target.value })
                }
              />
            </div>
            <input
              id="fattening-add-males"
              name="males"
              type="number"
              placeholder="Самців"
              value={form.males}
              onChange={(e) => setForm({ ...form, males: e.target.value })}
            />
            <input
              id="fattening-add-females"
              name="females"
              type="number"
              placeholder="Самиць"
              value={form.females}
              onChange={(e) => setForm({ ...form, females: e.target.value })}
            />
            <input
              id="fattening-add-unknown"
              name="unknown"
              type="number"
              placeholder="Стать невідома"
              value={form.unknown}
              onChange={(e) => setForm({ ...form, unknown: e.target.value })}
            />
            <div></div>
            <input
              id="fattening-add-notes"
              name="notes"
              placeholder="Нотатки"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="fattening-form-full"
            />
          </div>
          {error && <p className="fattening-error">{error}</p>}
          <button
            className="fattening-save-btn"
            onClick={handleAdd}
            disabled={saving || !form.cage_number}
          >
            {saving ? "Збереження..." : "Зберегти"}
          </button>
        </div>
      )}

      {/* ── Форма редагування ── */}
      {editingCage && (
        <div className="fattening-form fattening-edit-form">
          <h3>✏️ Редагування клітки {editingCage.cage_number}</h3>
          <div className="fattening-form-grid">
            <input
              id="fattening-edit-cage-number"
              name="cage_number"
              placeholder="Номер клітки *"
              value={editingCage.cage_number}
              onChange={(e) =>
                setEditingCage({ ...editingCage, cage_number: e.target.value })
              }
            />
            <input
              id="fattening-edit-breed"
              name="breed"
              placeholder="Порода"
              value={editingCage.breed || ""}
              onChange={(e) =>
                setEditingCage({ ...editingCage, breed: e.target.value })
              }
            />
            <input
              id="fattening-edit-birth-year"
              name="birth_year"
              placeholder="Рік народження"
              value={editingCage.birth_year || ""}
              onChange={(e) =>
                setEditingCage({ ...editingCage, birth_year: e.target.value })
              }
            />
            <div></div>
            <div className="fattening-form-field">
              <label htmlFor="fattening-edit-birth-date">Дата народження</label>
              <input
                id="fattening-edit-birth-date"
                type="date"
                value={editingCage.birth_date || ""}
                onChange={(e) =>
                  setEditingCage({
                    ...editingCage,
                    birth_date: e.target.value,
                    slaughter_date: calcSlaughterDate(e.target.value),
                  })
                }
              />
            </div>
            <div className="fattening-form-field">
              <label htmlFor="fattening-edit-slaughter-date">
                Планова дата забою (авто +110 днів)
              </label>
              <input
                id="fattening-edit-slaughter-date"
                type="date"
                value={editingCage.slaughter_date || ""}
                onChange={(e) =>
                  setEditingCage({
                    ...editingCage,
                    slaughter_date: e.target.value,
                  })
                }
              />
            </div>
            <input
              id="fattening-edit-males"
              name="males"
              type="number"
              placeholder="Самців"
              value={editingCage.males || ""}
              onChange={(e) =>
                setEditingCage({
                  ...editingCage,
                  males: Number(e.target.value),
                })
              }
            />
            <input
              id="fattening-edit-females"
              name="females"
              type="number"
              placeholder="Самиць"
              value={editingCage.females || ""}
              onChange={(e) =>
                setEditingCage({
                  ...editingCage,
                  females: Number(e.target.value),
                })
              }
            />
            <input
              id="fattening-edit-unknown"
              name="unknown"
              type="number"
              placeholder="Стать невідома"
              value={editingCage.unknown || ""}
              onChange={(e) =>
                setEditingCage({
                  ...editingCage,
                  unknown: Number(e.target.value),
                })
              }
            />
            <div></div>
            <input
              id="fattening-edit-notes"
              name="notes"
              placeholder="Нотатки"
              value={editingCage.notes || ""}
              onChange={(e) =>
                setEditingCage({ ...editingCage, notes: e.target.value })
              }
              className="fattening-form-full"
            />
          </div>
          {error && <p className="fattening-error">{error}</p>}
          <div className="fattening-edit-actions">
            <button
              className="fattening-cancel-btn"
              onClick={() => setEditingCage(null)}
            >
              Скасувати
            </button>
            <button
              className="fattening-save-btn"
              onClick={handleEdit}
              disabled={saving}
            >
              {saving ? "Збереження..." : "Зберегти зміни"}
            </button>
          </div>
        </div>
      )}

      {/* ── Список кліток ── */}
      {loading ? (
        <p className="fattening-loading">Завантаження...</p>
      ) : cages.length === 0 && !pageError ? (
        // Змінено: при помилці завантаження не показуємо "кліток ще немає"
        <div className="fattening-empty-state">
          <div className="fattening-empty-illustration">🥩</div>
          <h3 className="fattening-empty-title">Кліток відгодівлі ще немає</h3>
          <p className="fattening-empty-desc">
            Додайте першу клітку відгодівлі, вкажіть кількість кролів, дату
            народження та система автоматично розрахує рекомендований термін
            забою.
          </p>
        </div>
      ) : (
        <div className="fattening-grid">
          {cages.map((cage) => {
            const today = new Date();

            const parseBirthYear = (val: string): string => {
              if (!val) return "";
              const parts = val.split(".");
              if (parts.length === 3)
                return `${parts[2]}-${parts[1]}-${parts[0]}`;
              return "";
            };

            const birthIso = cage.birth_date || parseBirthYear(cage.birth_year);

            const slaughterStr =
              cage.slaughter_date ||
              (birthIso ? calcSlaughterDate(birthIso) : null);

            const slaughter = slaughterStr ? new Date(slaughterStr) : null;
            const daysLeft = slaughter
              ? Math.ceil(
                  (slaughter.getTime() - today.getTime()) /
                    (1000 * 60 * 60 * 24),
                )
              : null;

            const ageInDays = birthIso
              ? Math.floor(
                  (today.getTime() - new Date(birthIso).getTime()) /
                    (1000 * 60 * 60 * 24),
                )
              : null;

            return (
              <div key={cage.id} className="fattening-card">
                <div className="fattening-card-top">
                  <span className="fattening-cage-num">
                    Клітка {cage.cage_number}
                  </span>
                  <div className="fattening-card-btns">
                    <button
                      className="fattening-edit-btn"
                      onClick={() => setEditingCage(cage)}
                    >
                      Редагувати
                    </button>
                    <button
                      className="fattening-sell-btn"
                      onClick={() => openSellModal(cage)}
                    >
                      Продано
                    </button>
                    {(cage.males > 0 || cage.females > 0) && (
                      <button
                        className="fattening-breed-btn"
                        onClick={() => openBreedModal(cage)}
                      >
                        На плем'я
                      </button>
                    )}
                    <button
                      className="fattening-slaughter-btn"
                      onClick={() => openSlaughterModal(cage)}
                    >
                      Забій
                    </button>
                    {/* Додано: падіж */}
                    <button
                      className="fattening-sell-btn"
                      onClick={() => openDeathModal(cage)}
                    >
                      Падіж
                    </button>
                    <button
                      className="fattening-delete-btn"
                      onClick={() => handleDelete(cage.id)}
                    >
                      Видалити
                    </button>
                  </div>
                </div>
                {cage.breed && (
                  <p className="fattening-breed">
                    Порода: <strong>{cage.breed}</strong>
                  </p>
                )}
                {cage.birth_year && (
                  <p className="fattening-year">
                    Рік нар.: <strong>{cage.birth_year}</strong>
                  </p>
                )}
                {cage.birth_date && (
                  <p className="fattening-year">
                    Нар.:{" "}
                    <strong>
                      {new Date(cage.birth_date).toLocaleDateString("uk-UA")}
                    </strong>
                  </p>
                )}
                {ageInDays !== null && (
                  <p className="fattening-year">
                    Вік:{" "}
                    <strong>
                      {ageInDays} дн.
                      {ageInDays >= 30 &&
                        (() => {
                          const months = Math.floor(ageInDays / 30);
                          const days = ageInDays % 30;
                          return ` (${months} міс.${days > 0 ? ` ${days} дн.` : ""})`;
                        })()}
                    </strong>
                  </p>
                )}
                {slaughter && daysLeft !== null && (
                  <p
                    className={`fattening-slaughter ${daysLeft <= 7 ? "soon" : ""}`}
                  >
                    Забій:{" "}
                    <strong>{slaughter.toLocaleDateString("uk-UA")}</strong>
                    {daysLeft > 0
                      ? ` (через ${daysLeft} дн.)`
                      : daysLeft === 0
                        ? " (сьогодні!)"
                        : ` (прострочено на ${Math.abs(daysLeft)} дн.)`}
                  </p>
                )}
                <div className="fattening-card-stats">
                  {cage.males > 0 && <span>♂ {cage.males} самців</span>}
                  {cage.females > 0 && <span>♀ {cage.females} самиць</span>}
                  {cage.unknown > 0 && <span>? {cage.unknown} невід.</span>}
                </div>
                {cage.notes && <p className="fattening-notes">{cage.notes}</p>}
              </div>
            );
          })}
        </div>
      )}

      {/* Додано: пояснення про падіж */}
      <div className="fattening-note">
        <button
          className="fattening-note-toggle"
          onClick={() => setShowDeathNote(!showDeathNote)}
        >
          <span>📋 Як записувати падіж</span>
          <span>{showDeathNote ? "▲" : "▼"}</span>
        </button>

        {showDeathNote && (
          <>
            <p>
              <strong>Падіж</strong> — це тварини, які загинули самі (хвороба,
              травма, спека, невідома причина). Забій і продаж сюди не
              записуються: для них є окремі кнопки.
            </p>
            <p>
              <strong>Як записати:</strong> натисніть «Падіж» на картці клітки,
              вкажіть кількість і дату. Маса та причина необов&apos;язкові. Маса
              вказується загальна для всіх загиблих, у кілограмах.
            </p>
            <p>
              <strong>Що станеться:</strong> кількість у клітці зменшиться, а
              запис з&apos;явиться в журналі «Падіж» на цій сторінці. Якщо в
              клітці не лишиться жодної тварини, картка зникне зі списку.
            </p>
            <p>
              <strong>Якщо помилилися:</strong> видаліть запис у журналі й
              виправте кількість через «Редагувати». Сама вона не відновиться.
              Якщо картка вже зникла, клітку доведеться додати знову.
            </p>
            <p>
              Якщо за короткий час гине кілька тварин або причина невідома,
              зверніться до ветеринара.
            </p>
          </>
        )}
      </div>

      {/* ── Зноска ── */}
      <div className="fattening-note">
        <button
          className="fattening-note-toggle"
          onClick={() => setShowNote(!showNote)}
        >
          <span>📋 Рекомендовані терміни забою</span>
          <span>{showNote ? "▲" : "▼"}</span>
        </button>

        {showNote && (
          <>
            <p>
              Оптимальний вік забою кроликів залежить від породи та мети
              розведення. Загальне правило —{" "}
              <strong>не раніше 3 місяців (90 днів)</strong> від народження.
            </p>
            <div className="fattening-note-grid">
              <div className="fattening-note-item">
                <span className="fattening-note-icon">🥩</span>
                <div>
                  <strong>М'ясні породи</strong>
                  <span>Каліфорнійський, Новозеландський, HYLA</span>
                  <span className="fattening-note-days">70–90 днів</span>
                </div>
              </div>
              <div className="fattening-note-item">
                <span className="fattening-note-icon">🐇</span>
                <div>
                  <strong>Універсальні породи</strong>
                  <span>Бургундський, Віденський, Термонський</span>
                  <span className="fattening-note-days">90–120 днів</span>
                </div>
              </div>
              <div className="fattening-note-item">
                <span className="fattening-note-icon">🦁</span>
                <div>
                  <strong>Великі породи</strong>
                  <span>Фландр, Сірий велетень, Білий велетень</span>
                  <span className="fattening-note-days">120–150 днів</span>
                </div>
              </div>
              <div className="fattening-note-item">
                <span className="fattening-note-icon">✂️</span>
                <div>
                  <strong>Хутрові породи</strong>
                  <span>Рекс, Шиншила, Віденський блакитний</span>
                  <span className="fattening-note-days">
                    після линьки (4–7 міс)
                  </span>
                </div>
              </div>
            </div>
            <div className="fattening-note-warn">
              ⚠️ <strong>Важливо:</strong> Не забивайте під час линьки — шкурка
              втратить товарний вигляд. У молодняку перша линька закінчується до
              4–4.5 місяців, друга — до 7–7.5 місяців.
            </div>
            <div
              className="fattening-note-warn"
              style={{
                background: "#e8f5e9",
                borderColor: "#a5d6a7",
                color: "#1b5e20",
              }}
            >
              ✅ <strong>Оптимальний вік для домашнього господарства:</strong>{" "}
              Для звичайних порід в домашніх умовах найкращий результат за
              якістю м'яса і рентабельністю — <strong>100–120 днів</strong>.
              Система автоматично пропонує <strong>110 днів</strong> як середнє
              значення, але ви завжди можете скоригувати дату вручну.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
