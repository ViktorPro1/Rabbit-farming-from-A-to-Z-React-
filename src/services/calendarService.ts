import { supabase } from "../lib/supabase";
// Додано: назва типу санітарної обробки
import { sanitaryLabel } from "../utils/sanitaryKind";

export type CalendarEventType =
    | "mating"
    | "matingControl"
    | "expectedBirth"
    | "nestbox"
    | "nestboxRemoval"
    | "paddockMating"
    | "paddockControl"
    | "paddockExpectedBirth"
    | "paddockNestbox"
    | "kindling"
    | "paddockKindling"
    | "weaning"
    | "weaningExpected"
    | "paddockWeaning"
    | "vaccination"
    | "vaccinationNext"
    | "treatment"
    | "treatmentNext"
    | "disinfection"
    | "disinfectionNext"
    | "slaughterPlanned"
    | "slaughterActual"
    | "quarantineEnd"
    | "weighing"
    | "weighingReminder"
    | "sale";

export interface CalendarEvent {
    id: string;
    date: string; // YYYY-MM-DD
    type: CalendarEventType;
    icon: string;
    title: string;
    subject: string;
    path: string;
}

interface EventDef {
    type: CalendarEventType;
    icon: string;
    title: string;
    path: string;
}

// Скільки днів після злучки готувати маточник (5 днів до очікуваного окролу
// на 31-й день вагітності — та сама логіка, що й getNestboxStatus у Matings.tsx)
const NESTBOX_DAYS_AFTER_MATING = 26;

// Скільки днів після окролу забирати маточник
// (та сама логіка, що й NESTBOX_REMOVE_DAYS_AFTER_BIRTH у Matings.tsx)
const NESTBOX_REMOVE_DAYS_AFTER_BIRTH = 20;

// Цільовий день відлучення від народження, залежно від схеми злучування
// (та сама логіка, що й WEANING_SCHEME у Matings.tsx)
const WEANING_TARGET_DAYS: Record<string, number> = {
    intensive: 28,
    semi_intensive: 45,
    extensive: 60,
};
const DEFAULT_WEANING_TARGET_DAYS = WEANING_TARGET_DAYS.extensive;

const EVENT_DEFS: Record<CalendarEventType, EventDef> = {
    mating: { type: "mating", icon: "🐇", title: "Злучка", path: "/matings" },
    matingControl: {
        type: "matingControl",
        icon: "🔍",
        title: "Контрольна злучка",
        path: "/matings",
    },
    expectedBirth: {
        type: "expectedBirth",
        icon: "🍼",
        title: "Очікуваний окріл",
        path: "/matings",
    },
    nestbox: {
        type: "nestbox",
        icon: "🪺",
        title: "Підготувати маточник",
        path: "/matings",
    },
    nestboxRemoval: {
        type: "nestboxRemoval",
        icon: "📤",
        title: "Забрати маточник",
        path: "/matings",
    },
    paddockMating: {
        type: "paddockMating",
        icon: "🐇",
        title: "Злучка (вольєр)",
        path: "/paddocks",
    },
    paddockControl: {
        type: "paddockControl",
        icon: "🔍",
        title: "Контрольна злучка (вольєр)",
        path: "/paddocks",
    },
    paddockExpectedBirth: {
        type: "paddockExpectedBirth",
        icon: "🍼",
        title: "Очікуваний окріл (вольєр)",
        path: "/paddocks",
    },
    paddockNestbox: {
        type: "paddockNestbox",
        icon: "🪺",
        title: "Підготувати маточник (вольєр)",
        path: "/paddocks",
    },
    kindling: { type: "kindling", icon: "🐰", title: "Окріл", path: "/matings" },
    paddockKindling: {
        type: "paddockKindling",
        icon: "🐰",
        title: "Окріл (вольєр)",
        path: "/paddocks",
    },
    weaning: {
        type: "weaning",
        icon: "🥕",
        title: "Відлучення",
        path: "/matings",
    },
    weaningExpected: {
        type: "weaningExpected",
        icon: "✂️",
        title: "Планове відлучення",
        path: "/matings",
    },
    paddockWeaning: {
        type: "paddockWeaning",
        icon: "🥕",
        title: "Відлучення (вольєр)",
        path: "/paddocks",
    },
    vaccination: {
        type: "vaccination",
        icon: "💉",
        title: "Вакцинація",
        path: "/my-vaccinations",
    },
    vaccinationNext: {
        type: "vaccinationNext",
        icon: "💉",
        title: "Наступна вакцинація",
        path: "/my-vaccinations",
    },
    treatment: {
        type: "treatment",
        icon: "💊",
        title: "Лікування",
        path: "/my-treatments",
    },
    treatmentNext: {
        type: "treatmentNext",
        icon: "💊",
        title: "Наступний прийом препарату",
        path: "/my-treatments",
    },
    disinfection: {
        type: "disinfection",
        icon: "🧴",
        title: "Дезінфекція клітки",
        path: "/disinfection-log",
    },
    disinfectionNext: {
        type: "disinfectionNext",
        icon: "🧴",
        title: "Планова дезінфекція",
        path: "/disinfection-log",
    },
    slaughterPlanned: {
        type: "slaughterPlanned",
        icon: "🥩",
        title: "Плановий забій",
        path: "/fattening",
    },
    slaughterActual: {
        type: "slaughterActual",
        icon: "🥩",
        title: "Забій виконано",
        path: "/fattening",
    },
    quarantineEnd: {
        type: "quarantineEnd",
        icon: "🔒",
        title: "Кінець карантину",
        path: "/quarantine",
    },
    weighing: {
        type: "weighing",
        icon: "⚖️",
        title: "Контроль ваги",
        path: "/weighing",
    },
    weighingReminder: {
        type: "weighingReminder",
        icon: "🔔",
        title: "Час зважити",
        path: "/weighing",
    },
    sale: { type: "sale", icon: "💰", title: "Продаж", path: "/fattening" },
};

function makeEvent(
    id: string,
    date: string | null | undefined,
    type: CalendarEventType,
    subject: string,
): CalendarEvent | null {
    if (!date) return null;
    const def = EVENT_DEFS[type];
    return {
        id,
        date,
        type: def.type,
        icon: def.icon,
        title: def.title,
        subject,
        path: def.path,
    };
}

/**
 * Додає задану кількість днів до дати у форматі YYYY-MM-DD.
 *
 * ФІКС: попередня версія форматувала результат через
 * `d.toISOString().slice(0, 10)`. toISOString() завжди повертає час у UTC,
 * тоді як `d` тут будується й змінюється в ЛОКАЛЬНОМУ часовому поясі
 * браузера. Для користувачів у поясі попереду UTC (Київ, влітку UTC+3)
 * північ за місцевим часом — це ще ~21:00 попередньої доби за UTC, тому
 * toISOString() систематично зсував дату на -1 день (підтверджено
 * розбіжністю з бекендом: реальна ціль зважування виходила 2026-09-12,
 * а календар показував 2026-09-11). Тепер результат формується виключно
 * з локальних компонентів дати (getFullYear/getMonth/getDate), без
 * переходу через UTC — зсуву більше немає.
 */
function addDays(dateStr: string | null | undefined, days: number): string | null {
    if (!dateStr) return null;
    const d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + days);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

/**
 * Завантажує всі події господарства у заданому діапазоні дат
 * (fromDate/toDate у форматі YYYY-MM-DD, включно).
 * Джерело даних — уже існуючі таблиці, нових таблиць не створюється.
 */
export async function loadCalendarEvents(
    userId: string,
    fromDate: string,
    toDate: string,
): Promise<CalendarEvent[]> {
    const inRange = (d: string | null | undefined) =>
        !!d && d >= fromDate && d <= toDate;

    const [
        matingsRes,
        paddockMatingsRes,
        littersRes,
        paddockLittersRes,
        vaccinationsRes,
        treatmentsRes,
        disinfectionsRes,
        fatteningRes,
        quarantineRes,
        weighingsRes,
        salesRes,
        reminderRabbitsRes,
        reminderFatteningRes,
        allRabbitsRes,
    ] = await Promise.all([
        supabase
            .from("matings")
            .select(
                "id, mating_date, control_date, expected_birth, female_id, female_cage, male_cage, is_archived, breeding_scheme, nestbox_date",
            )
            .eq("user_id", userId),
        supabase
            .from("paddock_matings")
            .select("id, mating_date, control_date, expected_birth, paddock_id")
            .eq("user_id", userId),
        supabase
            .from("litters")
            .select(
                "id, birth_date, weaned_date, mother_id, father_id, actual_male_id, actual_female_id, litter_mating_date, litter_control_date, litter_expected_birth, nestbox_date, nestbox_removed_date, failure_type, mating_id",
            )
            .eq("user_id", userId),
        supabase
            .from("paddock_litters")
            .select("id, birth_date, weaned_date, paddock_mating_id")
            .eq("user_id", userId),
        supabase
            .from("vaccinations")
            .select("id, date, next_date, cage_number, vaccine_name, vaccine_type")
            .eq("user_id", userId),
        supabase
            .from("treatments")
            .select("id, date, next_date, cage_number, drug_name, duration_days")
            .eq("user_id", userId),
        supabase
            .from("cage_disinfections")
            .select("id, disinfection_date, next_date, cage_number, product, kind")
            .eq("user_id", userId),
        supabase
            .from("fattening")
            .select("id, slaughter_date, slaughtered_at, cage_number, is_active")
            .eq("user_id", userId),
        supabase
            .from("quarantine")
            .select("id, end_date, name, from_cage, is_active")
            .eq("user_id", userId),
        supabase
            .from("weighings")
            .select(
                "id, weighing_date, rabbit_name, litter_label, rabbit_id, fattening_id",
            )
            .eq("user_id", userId),
        supabase
            .from("sales")
            .select("id, sold_at, cage_number, buyer")
            .eq("user_id", userId),
        // Тільки ті кролики/клітки, для яких задано власний інтервал
        // нагадування (reminder_days) на сторінці "Зважування"
        supabase
            .from("rabbits")
            .select("id, name, cage_number, reminder_days")
            .eq("user_id", userId)
            .eq("is_active", true)
            .not("reminder_days", "is", null),
        supabase
            .from("fattening")
            .select("id, cage_number, reminder_days")
            .eq("user_id", userId)
            .eq("is_active", true)
            .not("reminder_days", "is", null),
        // Усі кролики (разом з архівними) — для визначення клітки самця/самки
        // у повторних злучках всередині запису окролу
        supabase
            .from("rabbits")
            .select("id, cage_number, is_active, archive_reason")
            .eq("user_id", userId),
    ]);

    const events: CalendarEvent[] = [];

    const cageByRabbitId = new Map<string, string>();
    (allRabbitsRes.data || []).forEach((r) => {
        if (r.cage_number) cageByRabbitId.set(r.id, r.cage_number);
    });

    // Вибулі кролики (загинув, забій, продаж, інше). Карантин теж ставить
    // is_active = false, але без archive_reason, тому сюди не потрапляє
    const goneRabbitIds = new Set<string>();
    (allRabbitsRes.data || []).forEach((r) => {
        if (r.is_active === false && r.archive_reason) goneRabbitIds.add(r.id);
    });

    const archivedMatingIds = new Set<string>();
    const femaleIdByMatingId = new Map<string, string>();
    (matingsRes.data || []).forEach((m) => {
        if (m.is_archived === true) archivedMatingIds.add(m.id);
        if (m.female_id) femaleIdByMatingId.set(m.id, m.female_id);
    });

    const schemeByMatingId = new Map<string, string>();
    const femaleCageByMatingId = new Map<string, string>();
    const maleCageByMatingId = new Map<string, string>();
    (matingsRes.data || []).forEach((m) => {
        if (m.breeding_scheme) schemeByMatingId.set(m.id, m.breeding_scheme);
        if (m.female_cage) femaleCageByMatingId.set(m.id, m.female_cage);
        if (m.male_cage) maleCageByMatingId.set(m.id, m.male_cage);
    });

    // Злучки, для яких маточник уже підготовлено (або окріл уже стався)
    // у пов'язаному записі окролу — для них завдання "Підготувати маточник" не потрібне
    const preparedMatingIds = new Set<string>();
    (littersRes.data || []).forEach((l) => {
        if (l.mating_id && (l.nestbox_date || l.birth_date)) {
            preparedMatingIds.add(l.mating_id);
        }
    });

    // Додано: злучки, після яких окріл уже записаний (повторна злучка могла
    // бути зайвою, і самка окотилась від першої). Очікуваний окріл для них
    // більше не показуємо
    const kindledMatingIds = new Set<string>();
    (matingsRes.data || []).forEach((m) => {
        const hasBirth = (littersRes.data || []).some(
            (l) =>
                l.mating_id === m.id &&
                l.birth_date &&
                l.birth_date >= m.mating_date,
        );
        if (hasBirth) kindledMatingIds.add(m.id);
    });

    (matingsRes.data || []).forEach((m) => {
        if (m.is_archived === true) return;
        // Замінено: раніше очікувані події показувались і для вибулої самки.
        // Тепер для неї лишається тільки сама злучка як факт
        const isFemaleGone = goneRabbitIds.has(m.female_id);
        const subject = `Клітка ${m.female_cage || "?"} × ${m.male_cage || "?"}`;
        [
            makeEvent(m.id, m.mating_date, "mating", subject),
            isFemaleGone
                ? null
                : makeEvent(m.id, m.control_date, "matingControl", subject),
            // Замінено: раніше очікуваний окріл показувався і після того,
            // як окріл уже записаний
            isFemaleGone || kindledMatingIds.has(m.id)
                ? null
                : makeEvent(m.id, m.expected_birth, "expectedBirth", subject),
            // Маточник готують у клітці самки, тому самець у підписі не потрібен
            isFemaleGone || m.nestbox_date || preparedMatingIds.has(m.id)
                ? null
                : makeEvent(
                    `${m.id}-nestbox`,
                    addDays(m.mating_date, NESTBOX_DAYS_AFTER_MATING),
                    "nestbox",
                    m.female_cage ? `Клітка ${m.female_cage}` : subject,
                ),
        ].forEach((e) => e && inRange(e.date) && events.push(e));
    });

    (paddockMatingsRes.data || []).forEach((m) => {
        const subject = `Вольєр`;
        [
            makeEvent(m.id, m.mating_date, "paddockMating", subject),
            makeEvent(m.id, m.control_date, "paddockControl", subject),
            makeEvent(m.id, m.expected_birth, "paddockExpectedBirth", subject),
            makeEvent(
                `${m.id}-nestbox`,
                addDays(m.mating_date, NESTBOX_DAYS_AFTER_MATING),
                "paddockNestbox",
                subject,
            ),
        ].forEach((e) => e && inRange(e.date) && events.push(e));
    });

    (littersRes.data || []).forEach((l) => {
        const subject = "Окріл";

        // Підпис для подій повторної злучки всередині існуючого запису
        // (litter_mating_date / litter_control_date / litter_expected_birth /
        // маточник): такий самий формат "Клітка X × Y", як у звичайної злучки.
        // Самець у повторній злучці може бути іншим, ніж у батьківській, тому
        // спочатку беремо кролика з самого окролу (actual_male_id, потім
        // father_id) і його клітку з таблиці rabbits; лише якщо там порожньо —
        // клітку батьківської злучки. Те саме для самки.
        const litterMaleId = l.actual_male_id || l.father_id;
        const litterFemaleId = l.actual_female_id || l.mother_id;
        const litterMaleCage =
            (litterMaleId && cageByRabbitId.get(litterMaleId)) ||
            maleCageByMatingId.get(l.mating_id);
        const litterFemaleCage =
            (litterFemaleId && cageByRabbitId.get(litterFemaleId)) ||
            femaleCageByMatingId.get(l.mating_id);
        const matingSubject =
            litterFemaleCage || litterMaleCage
                ? `Клітка ${litterFemaleCage || "?"} × ${litterMaleCage || "?"}`
                : subject;

        // Підпис для відлучення: клітка матері (де сидить виводок),
        // щоб замість загального "Окріл" було видно, про яку клітку мова.
        const weaningSubject = litterFemaleCage
            ? `Клітка ${litterFemaleCage}`
            : subject;

        // Очікуваних подій повторної злучки немає, якщо батьківська злучка
        // в архіві або самка вибула
        const femaleId = litterFemaleId || femaleIdByMatingId.get(l.mating_id);
        const isPlanCancelled =
            archivedMatingIds.has(l.mating_id) ||
            (!!femaleId && goneRabbitIds.has(femaleId));

        // Маточник для повторної злучки конкретного окролу — тільки якщо
        // окріл ще не стався і маточник ще не позначений готовим
        const nestboxEvent =
            !isPlanCancelled && !l.birth_date && !l.nestbox_date
                ? makeEvent(
                    `${l.id}-nestbox`,
                    addDays(l.litter_mating_date, NESTBOX_DAYS_AFTER_MATING),
                    "nestbox",
                    // Маточник готують у клітці самки, самець не потрібен
                    litterFemaleCage ? `Клітка ${litterFemaleCage}` : subject,
                )
                : null;

        // Забрати маточник: окріл + 20 днів — тільки якщо окріл вдалий,
        // відлучення ще не було і маточник ще не позначений забраним
        const nestboxRemovalEvent =
            l.birth_date &&
                !l.failure_type &&
                !l.weaned_date &&
                !l.nestbox_removed_date
                ? makeEvent(
                    `${l.id}-nestbox-removal`,
                    addDays(l.birth_date, NESTBOX_REMOVE_DAYS_AFTER_BIRTH),
                    "nestboxRemoval",
                    femaleCageByMatingId.get(l.mating_id)
                        ? `Клітка ${femaleCageByMatingId.get(l.mating_id)}`
                        : subject,
                )
                : null;

        // Планове відлучення — тільки якщо окріл уже стався, а відлучення ще ні;
        // цільовий день залежить від схеми злучування батьківської злучки
        const weaningEvent =
            l.birth_date && !l.weaned_date
                ? makeEvent(
                    `${l.id}-weaning-expected`,
                    addDays(
                        l.birth_date,
                        WEANING_TARGET_DAYS[
                        schemeByMatingId.get(l.mating_id) || ""
                        ] ?? DEFAULT_WEANING_TARGET_DAYS,
                    ),
                    "weaningExpected",
                    weaningSubject,
                )
                : null;
        [
            makeEvent(l.id, l.birth_date, "kindling", subject),
            makeEvent(l.id, l.weaned_date, "weaning", weaningSubject),
            makeEvent(
                `${l.id}-mating`,
                l.litter_mating_date,
                "mating",
                matingSubject,
            ),
            isPlanCancelled
                ? null
                : makeEvent(
                    `${l.id}-control`,
                    l.litter_control_date,
                    "matingControl",
                    matingSubject,
                ),
            // Замінено: раніше перевірявся лише isPlanCancelled, тому
            // очікуваний окріл лишався і після записаного окролу
            isPlanCancelled || l.birth_date || l.failure_type
                ? null
                : makeEvent(
                    `${l.id}-expected`,
                    l.litter_expected_birth,
                    "expectedBirth",
                    matingSubject,
                ),
            nestboxEvent,
            nestboxRemovalEvent,
            weaningEvent,
        ].forEach((e) => e && inRange(e.date) && events.push(e));
    });

    (paddockLittersRes.data || []).forEach((l) => {
        const subject = "Окріл (вольєр)";
        [
            makeEvent(l.id, l.birth_date, "paddockKindling", subject),
            makeEvent(l.id, l.weaned_date, "paddockWeaning", subject),
        ].forEach((e) => e && inRange(e.date) && events.push(e));
    });

    (vaccinationsRes.data || []).forEach((v) => {
        const subject = `Клітка ${v.cage_number || "?"} — ${v.vaccine_name || v.vaccine_type || ""}`;
        [
            makeEvent(v.id, v.date, "vaccination", subject),
            makeEvent(`${v.id}-next`, v.next_date, "vaccinationNext", subject),
        ].forEach((e) => e && inRange(e.date) && events.push(e));
    });

    (treatmentsRes.data || []).forEach((t) => {
        const subject = `Клітка ${t.cage_number || "?"} — ${t.drug_name || ""}`;
        // Багатоденний курс: окрема подія на кожен день курсу з підписом
        // "день N з M". Для разових прийомів (duration_days порожнє або 1)
        // поведінка та сама, що й раніше.
        const courseDays =
            t.duration_days && t.duration_days > 1 ? t.duration_days : 0;
        const dayLabel = (n: number) =>
            courseDays ? `${subject} (день ${n} з ${courseDays})` : subject;

        [
            makeEvent(t.id, t.date, "treatment", dayLabel(1)),
            makeEvent(`${t.id}-next`, t.next_date, "treatmentNext", subject),
        ].forEach((e) => e && inRange(e.date) && events.push(e));

        for (let n = 2; n <= courseDays; n++) {
            const e = makeEvent(
                `${t.id}-day-${n}`,
                addDays(t.date, n - 1),
                "treatment",
                dayLabel(n),
            );
            if (e && inRange(e.date)) events.push(e);
        }
    });

    (disinfectionsRes.data || []).forEach((d) => {
        const subject = `Клітка ${d.cage_number || "?"} — ${d.product || ""}`;
        [
            makeEvent(d.id, d.disinfection_date, "disinfection", subject),
            makeEvent(`${d.id}-next`, d.next_date, "disinfectionNext", subject),
        ].forEach((e) => {
            if (!e || !inRange(e.date)) return;
            // Додано: для дезінсекції та дератизації своя назва події
            if (d.kind && d.kind !== "disinfection") {
                e.title = sanitaryLabel(d.kind);
            }
            events.push(e);
        });
    });

    (fatteningRes.data || []).forEach((f) => {
        const subject = `Клітка ${f.cage_number || "?"}`;
        // Плановий забій показуємо лише для активних кліток, у яких забій
        // ще не виконано. Для забитих, проданих чи видалених кліток
        // планова подія більше не актуальна.
        const isStillPlanned = f.is_active === true && !f.slaughtered_at;
        [
            isStillPlanned
                ? makeEvent(f.id, f.slaughter_date, "slaughterPlanned", subject)
                : null,
            makeEvent(`${f.id}-done`, f.slaughtered_at, "slaughterActual", subject),
        ].forEach((e) => e && inRange(e.date) && events.push(e));
    });

    (quarantineRes.data || []).forEach((q) => {
        if (!q.is_active) return;
        const subject = q.name || `З клітки ${q.from_cage || "?"}`;
        const e = makeEvent(q.id, q.end_date, "quarantineEnd", subject);
        if (e && inRange(e.date)) events.push(e);
    });

    (weighingsRes.data || []).forEach((w) => {
        const subject = w.rabbit_name || w.litter_label || "Зважування";
        const e = makeEvent(w.id, w.weighing_date, "weighing", subject);
        if (e && inRange(e.date)) events.push(e);
    });

    // ── Нагадування про наступне зважування ──
    // Для кожного кролика/клітки з reminder_days шукаємо дату останнього
    // зважування серед усіх завантажених записів (weighingsRes без
    // фільтра по діапазону) і додаємо подію on last + reminder_days.
    // Та сама логіка, що й ReminderBadge на сторінці "Зважування".
    if (
        (reminderRabbitsRes.data && reminderRabbitsRes.data.length) ||
        (reminderFatteningRes.data && reminderFatteningRes.data.length)
    ) {
        const lastWeighingByRabbit = new Map<string, string>();
        const lastWeighingByFattening = new Map<string, string>();

        (weighingsRes.data || []).forEach((w) => {
            if (w.rabbit_id) {
                const prev = lastWeighingByRabbit.get(w.rabbit_id);
                if (!prev || w.weighing_date > prev) {
                    lastWeighingByRabbit.set(w.rabbit_id, w.weighing_date);
                }
            } else if (w.fattening_id) {
                const prev = lastWeighingByFattening.get(w.fattening_id);
                if (!prev || w.weighing_date > prev) {
                    lastWeighingByFattening.set(w.fattening_id, w.weighing_date);
                }
            }
        });

        (reminderRabbitsRes.data || []).forEach((r) => {
            const lastDate = lastWeighingByRabbit.get(r.id);
            if (!lastDate || !r.reminder_days) return;
            const subject = r.cage_number
                ? `${r.name} (кл.${r.cage_number})`
                : r.name;
            const e = makeEvent(
                `weighing-reminder-rabbit-${r.id}`,
                addDays(lastDate, r.reminder_days),
                "weighingReminder",
                subject,
            );
            if (e && inRange(e.date)) events.push(e);
        });

        (reminderFatteningRes.data || []).forEach((f) => {
            const lastDate = lastWeighingByFattening.get(f.id);
            if (!lastDate || !f.reminder_days) return;
            const subject = `Клітка ${f.cage_number || "?"}`;
            const e = makeEvent(
                `weighing-reminder-fattening-${f.id}`,
                addDays(lastDate, f.reminder_days),
                "weighingReminder",
                subject,
            );
            if (e && inRange(e.date)) events.push(e);
        });
    }

    (salesRes.data || []).forEach((s) => {
        const subject = `Клітка ${s.cage_number || "?"}${s.buyer ? ` — ${s.buyer}` : ""}`;
        const e = makeEvent(s.id, s.sold_at, "sale", subject);
        if (e && inRange(e.date)) events.push(e);
    });

    events.sort((a, b) => a.date.localeCompare(b.date));
    return events;
}

/** Групує події по датах для відображення у вигляді списку днів. */
export function groupEventsByDate(
    events: CalendarEvent[],
): { date: string; events: CalendarEvent[] }[] {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((e) => {
        const arr = map.get(e.date) || [];
        arr.push(e);
        map.set(e.date, arr);
    });
    return Array.from(map.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, evs]) => ({ date, events: evs }));
}