import { supabase, sendToUser } from './push.js';
import { addDays } from './dates.js';
import { sendEmail } from './email.js';
import { renderTemplate } from './email-templates.js';

const WEANING_SCHEME_DAYS: Record<string, number> = {
    intensive: 28,
    semi_intensive: 45,
    extensive: 60,
};

type CheckResult = { sent: number; error?: string };

// Вибулі кролики (з причиною архівування) серед переданих id.
// Якщо запит не вдався, нагадування не відсіюємо
async function goneRabbits(ids: (string | null | undefined)[]): Promise<Set<string>> {
    const unique = [...new Set(ids.filter((id): id is string => !!id))];
    if (unique.length === 0) return new Set();

    const { data, error } = await supabase
        .from('rabbits')
        .select('id, archive_reason')
        .in('id', unique)
        .eq('is_active', false);

    if (error) {
        console.error('[daily-reminders] goneRabbits query failed:', error);
        return new Set();
    }
    return new Set((data ?? []).filter((r) => r.archive_reason).map((r) => r.id));
}

// Відсіює записи повторних злучок, де батьківська злучка в архіві або самка вибула
async function activeRepeats<T extends {
    mating_id: string | null;
    mother_id: string | null;
    actual_female_id: string | null;
}>(litters: T[]): Promise<(T & { matingFemaleCage: string | null })[]> {
    const matingIds = [...new Set(litters.map((l) => l.mating_id).filter(Boolean))];
    const matingById = new Map<string, { is_archived: boolean; female_id: string | null; female_cage: string | null }>();

    if (matingIds.length > 0) {
        const { data, error } = await supabase
            .from('matings')
            .select('id, is_archived, female_id, female_cage')
            .in('id', matingIds);

        if (error) console.error('[daily-reminders] repeatMatings query failed:', error);
        (data ?? []).forEach((m) => matingById.set(m.id, m));
    }

    const femaleOf = (l: T) =>
        l.actual_female_id || l.mother_id || matingById.get(l.mating_id ?? '')?.female_id;
    const gone = await goneRabbits(litters.map(femaleOf));

    return litters
        .filter((l) => !matingById.get(l.mating_id ?? '')?.is_archived && !gone.has(femaleOf(l) ?? ''))
        .map((l) => ({ ...l, matingFemaleCage: matingById.get(l.mating_id ?? '')?.female_cage ?? null }));
}

// Поточні клітки кроликів за id. Якщо запит не вдався, клітка візьметься зі злучки
async function rabbitCages(ids: (string | null)[]): Promise<Map<string, string | null>> {
    const unique = [...new Set(ids.filter((id): id is string => !!id))];
    if (unique.length === 0) return new Map();

    const { data, error } = await supabase
        .from('rabbits')
        .select('id, cage_number')
        .in('id', unique);

    if (error) console.error('[daily-reminders] rabbitCages query failed:', error);
    return new Map((data ?? []).map((r) => [r.id, r.cage_number]));
}

// 1. Контрольна злучка завтра (перша злучка, таблиця matings)
export async function checkControlMatings(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('matings')
        .select('user_id, female_id, female_cage, male_cage')
        .eq('control_date', tomorrow)
        .eq('is_archived', false);

    if (error) {
        console.error('[daily-reminders] controlMatings query failed:', error);
        return { sent: 0, error: 'controlMatings' };
    }

    // Замінено: раніше нагадування йшло і про вибулу самку
    const gone = await goneRabbits((data ?? []).map((m) => m.female_id));
    const matings = (data ?? []).filter((m) => !gone.has(m.female_id));

    for (const m of matings) {
        await sendToUser(
            m.user_id,
            '🐇 Контрольна злучка завтра',
            `Клітка ${m.female_cage || '?'} × ${m.male_cage || '?'} — перевір завтра.`,
            '/matings'
        );
    }
    return { sent: matings.length };
}

// 2. Очікуваний окріл завтра (перша злучка, таблиця matings)
export async function checkExpectedBirths(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('matings')
        .select('user_id, female_id, female_cage')
        .eq('expected_birth', tomorrow)
        .eq('is_archived', false);

    if (error) {
        console.error('[daily-reminders] expectedBirths query failed:', error);
        return { sent: 0, error: 'expectedBirths' };
    }

    // Замінено: раніше нагадування йшло і про вибулу самку
    const gone = await goneRabbits((data ?? []).map((m) => m.female_id));
    const matings = (data ?? []).filter((m) => !gone.has(m.female_id));

    for (const m of matings) {
        await sendToUser(
            m.user_id,
            '🐰 Очікуваний окріл завтра',
            `Клітка ${m.female_cage || '?'} — завтра очікується окріл.`,
            '/matings'
        );
    }
    return { sent: matings.length };
}

// 3. Повторна контрольна злучка завтра (після попереднього окролу, таблиця litters)
export async function checkRepeatControls(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('litters')
        .select('user_id, mating_id, mother_id, actual_female_id')
        .eq('litter_control_date', tomorrow);

    if (error) {
        console.error('[daily-reminders] repeatControls query failed:', error);
        return { sent: 0, error: 'repeatControls' };
    }

    const litters = await activeRepeats(data ?? []);

    for (const l of litters) {
        await sendToUser(
            l.user_id,
            '🐇 Контрольна злучка завтра',
            'Перевір самку — контрольна дата повторної злучки.',
            '/matings'
        );
    }
    return { sent: litters.length };
}

// 4. Повторний очікуваний окріл завтра (таблиця litters)
export async function checkRepeatBirths(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('litters')
        .select('user_id, mating_id, mother_id, actual_female_id')
        .eq('litter_expected_birth', tomorrow);

    if (error) {
        console.error('[daily-reminders] repeatBirths query failed:', error);
        return { sent: 0, error: 'repeatBirths' };
    }

    const litters = await activeRepeats(data ?? []);

    // Клітка визначається так само, як у календарі: спочатку клітка самки
    // з окролу, а якщо самка там не вказана, то клітка з батьківської злучки
    const cages = await rabbitCages(litters.map((l) => l.actual_female_id || l.mother_id));

    for (const l of litters) {
        const cage = cages.get(l.actual_female_id || l.mother_id || '') || l.matingFemaleCage;
        await sendToUser(
            l.user_id,
            '🐰 Очікуваний окріл завтра',
            `Клітка ${cage || '?'} — завтра очікується окріл.`,
            '/matings'
        );
    }
    return { sent: litters.length };
}

// 5. Підготовка маточника завтра (litter_mating_date + 26 днів, ще не поставлений і окролу ще немає)
export async function checkNestboxPrep(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('litters')
        .select('user_id, litter_mating_date, mating_id, mother_id, actual_female_id')
        .is('birth_date', null)
        .is('nestbox_date', null)
        .not('litter_mating_date', 'is', null);

    if (error) {
        console.error('[daily-reminders] nestboxCandidates query failed:', error);
        return { sent: 0, error: 'nestboxCandidates' };
    }

    // Спочатку відбір за датою, щоб не тягнути з бази зайві злучки й кроликів
    const due = (data ?? []).filter((l) => addDays(l.litter_mating_date, 26) === tomorrow);

    let sent = 0;
    for (const l of await activeRepeats(due)) {
        await sendToUser(
            l.user_id,
            '📥 Підготувати маточник завтра',
            'Окріл наближається — час поставити маточник.',
            '/matings'
        );
        sent++;
    }
    return { sent };
}

// 6. Відлучення завтра (birth_date + дні за схемою злучування, ще не відлучено)
export async function checkWeaning(tomorrow: string): Promise<CheckResult> {
    const { data: candidates, error } = await supabase
        .from('litters')
        .select('user_id, birth_date, mating_id')
        .not('birth_date', 'is', null)
        .is('weaned_date', null);

    if (error) {
        console.error('[daily-reminders] weaningCandidates query failed:', error);
        return { sent: 0, error: 'weaningCandidates' };
    }

    const matingIds = [...new Set((candidates ?? []).map((l) => l.mating_id).filter(Boolean))];
    const schemeByMatingId: Record<string, string> = {};

    if (matingIds.length > 0) {
        const { data: matingsForScheme, error: schemeError } = await supabase
            .from('matings')
            .select('id, breeding_scheme')
            .in('id', matingIds);

        if (schemeError) {
            console.error('[daily-reminders] matingsForScheme query failed:', schemeError);
            // Продовжуємо з дефолтною схемою нижче, окрему помилку не рахуємо як провал усієї перевірки
        }

        (matingsForScheme ?? []).forEach((m) => {
            schemeByMatingId[m.id] = m.breeding_scheme || 'extensive';
        });
    }

    let sent = 0;
    for (const l of candidates ?? []) {
        const scheme = schemeByMatingId[l.mating_id] || 'extensive';
        const weaningDays = WEANING_SCHEME_DAYS[scheme] ?? WEANING_SCHEME_DAYS.extensive;
        if (addDays(l.birth_date, weaningDays) === tomorrow) {
            await sendToUser(
                l.user_id,
                '✂️ Відлучення завтра',
                'Крільченята готові до відлучення від Крольчихи.',
                '/matings'
            );
            sent++;
        }
    }
    return { sent };
}

// 7. Забій завтра (клітки відгодівлі, planned slaughter_date)
export async function checkSlaughter(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('fattening')
        .select('user_id, cage_number, breed')
        .eq('slaughter_date', tomorrow)
        .eq('is_active', true);

    if (error) {
        console.error('[daily-reminders] slaughterCages query failed:', error);
        return { sent: 0, error: 'slaughterCages' };
    }

    for (const c of data ?? []) {
        await sendToUser(
            c.user_id,
            '🔪 Забій завтра',
            `Клітка ${c.cage_number || '?'}${c.breed ? ` — ${c.breed}` : ''} — планова дата забою.`,
            '/fattening'
        );
    }
    return { sent: data?.length ?? 0 };
}

// 8. Лікування — наступний прийом препарату завтра
export async function checkTreatments(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('treatments')
        .select('user_id, cage_number, drug_name')
        .eq('next_date', tomorrow);

    if (error) {
        console.error('[daily-reminders] treatmentsDue query failed:', error);
        return { sent: 0, error: 'treatmentsDue' };
    }

    for (const t of data ?? []) {
        await sendToUser(
            t.user_id,
            '💊 Лікування завтра',
            `Клітка ${t.cage_number || '?'} — ${t.drug_name || 'наступний прийом препарату'}.`,
            '/my-treatments'
        );
    }
    return { sent: data?.length ?? 0 };
}

// 9. Вакцинація завтра
export async function checkVaccinations(tomorrow: string): Promise<CheckResult> {
    const { data, error } = await supabase
        .from('vaccinations')
        .select('user_id, cage_number, vaccine_name')
        .eq('next_date', tomorrow);

    if (error) {
        console.error('[daily-reminders] vaccinations query failed:', error);
        return { sent: 0, error: 'vaccinations' };
    }

    for (const v of data ?? []) {
        await sendToUser(
            v.user_id,
            '💉 Вакцинація завтра',
            `Клітка ${v.cage_number || '?'} — ${v.vaccine_name || 'щеплення'}.`,
            '/my-vaccinations'
        );
    }
    return { sent: data?.length ?? 0 };
}

// 10. Нагадування про зважування (reminder_days на rabbits/fattening,
// відлік від дати останнього зважування — та сама логіка, що й у
// loadCalendarEvents.ts / ReminderBadge на сторінці "Зважування")
export async function checkWeighing(tomorrow: string): Promise<CheckResult> {
    const { data: reminderRabbits, error: rabbitsError } = await supabase
        .from('rabbits')
        .select('id, name, cage_number, user_id, reminder_days')
        .eq('is_active', true)
        .not('reminder_days', 'is', null);

    if (rabbitsError) {
        console.error('[daily-reminders] reminderRabbits query failed:', rabbitsError);
        return { sent: 0, error: 'reminderRabbits' };
    }

    const { data: reminderFattening, error: fatteningError } = await supabase
        .from('fattening')
        .select('id, cage_number, user_id, reminder_days')
        .eq('is_active', true)
        .not('reminder_days', 'is', null);

    if (fatteningError) {
        console.error('[daily-reminders] reminderFattening query failed:', fatteningError);
        return { sent: 0, error: 'reminderFattening' };
    }

    if ((reminderRabbits?.length ?? 0) === 0 && (reminderFattening?.length ?? 0) === 0) {
        return { sent: 0 };
    }

    // Останнє зважування по кожному кролику/клітці відгодівлі — без фільтра
    // по даті, як і в loadCalendarEvents, бо тут важлива саме найновіша дата
    const { data: weighings, error: weighingsError } = await supabase
        .from('weighings')
        .select('weighing_date, rabbit_id, fattening_id');

    if (weighingsError) {
        console.error('[daily-reminders] weighings query failed:', weighingsError);
        return { sent: 0, error: 'weighings' };
    }

    const lastWeighingByRabbit = new Map<string, string>();
    const lastWeighingByFattening = new Map<string, string>();

    (weighings ?? []).forEach((w) => {
        if (w.rabbit_id) {
            const prev = lastWeighingByRabbit.get(w.rabbit_id);
            if (!prev || w.weighing_date > prev) lastWeighingByRabbit.set(w.rabbit_id, w.weighing_date);
        } else if (w.fattening_id) {
            const prev = lastWeighingByFattening.get(w.fattening_id);
            if (!prev || w.weighing_date > prev) lastWeighingByFattening.set(w.fattening_id, w.weighing_date);
        }
    });

    let sent = 0;

    for (const r of reminderRabbits ?? []) {
        const lastDate = lastWeighingByRabbit.get(r.id);
        if (!lastDate || !r.reminder_days) continue;
        if (addDays(lastDate, r.reminder_days) === tomorrow) {
            const subject = r.cage_number ? `${r.name} (кл.${r.cage_number})` : r.name;
            await sendToUser(
                r.user_id,
                '🔔 Час зважити',
                `${subject} — час чергового зважування.`,
                '/weighing'
            );
            sent++;
        }
    }

    for (const f of reminderFattening ?? []) {
        const lastDate = lastWeighingByFattening.get(f.id);
        if (!lastDate || !f.reminder_days) continue;
        if (addDays(lastDate, f.reminder_days) === tomorrow) {
            await sendToUser(
                f.user_id,
                '🔔 Час зважити',
                `Клітка ${f.cage_number || '?'} — час чергового зважування.`,
                '/weighing'
            );
            sent++;
        }
    }

    return { sent };
}

// 11. Пробний період закінчується через 3 дні (profiles.access_until, plan_type = 'trial')
// tomorrow — це "сьогодні + 1", тому "сьогодні + 3" = addDays(tomorrow, 2).
// Порівнюємо діапазоном [цільова дата 00:00, наступна доба 00:00), а не рівністю
// рядка, бо access_until — timestamptz, а не date, і час усередині доби може бути будь-який.
export async function checkTrialEndingSoon(tomorrow: string): Promise<CheckResult> {
    const targetDate = addDays(tomorrow, 2);
    const rangeStart = `${targetDate}T00:00:00.000Z`;
    const rangeEnd = `${addDays(targetDate, 1)}T00:00:00.000Z`;

    const { data, error } = await supabase
        .from('profiles')
        .select('email, access_until')
        .eq('plan_type', 'trial')
        .gte('access_until', rangeStart)
        .lt('access_until', rangeEnd);

    if (error) {
        console.error('[daily-reminders] trialEndingSoon query failed:', error);
        return { sent: 0, error: 'trialEndingSoon' };
    }

    let sent = 0;
    for (const p of data ?? []) {
        if (!p.email) continue;
        const html = renderTemplate('lyst-probnyi_period_zavershuyetsya_skoro.html', { K: '3' });
        const ok = await sendEmail(p.email, 'Ваш пробний період добігає кінця', html);
        if (ok) sent++;
    }
    return { sent };
}

// 12. Пробний період завершився сьогодні (profiles.access_until = сьогодні, plan_type = 'trial')
// tomorrow — це "сьогодні + 1", тому "сьогодні" = addDays(tomorrow, -1).
// Той самий принцип діапазону, що й у checkTrialEndingSoon — access_until це
// timestamptz, порівнюємо межами доби, а не рівністю рядка.
export async function checkTrialEndedToday(tomorrow: string): Promise<CheckResult> {
    const targetDate = addDays(tomorrow, -1);
    const rangeStart = `${targetDate}T00:00:00.000Z`;
    const rangeEnd = `${tomorrow}T00:00:00.000Z`;

    const { data, error } = await supabase
        .from('profiles')
        .select('email, access_until')
        .eq('plan_type', 'trial')
        .gte('access_until', rangeStart)
        .lt('access_until', rangeEnd);

    if (error) {
        console.error('[daily-reminders] trialEndedToday query failed:', error);
        return { sent: 0, error: 'trialEndedToday' };
    }

    let sent = 0;
    for (const p of data ?? []) {
        if (!p.email) continue;
        const html = renderTemplate('lyst-probnyi_period_zaversheno_pidpyska.html');
        const ok = await sendEmail(p.email, 'Ваш пробний період завершено', html);
        if (ok) sent++;
    }
    return { sent };
}

// 13. Прохання відгуку через 2 дні після завершення пробного (profiles.access_until,
// plan_type все ще 'trial' — тобто людина не оформила підписку). Ціль = access_until + 2 дні.
// tomorrow — це "сьогодні + 1", тому "сьогодні - 2" = addDays(tomorrow, -3).
export async function checkTrialFeedbackRequest(tomorrow: string): Promise<CheckResult> {
    const targetDate = addDays(tomorrow, -3);
    const rangeStart = `${targetDate}T00:00:00.000Z`;
    const rangeEnd = `${addDays(targetDate, 1)}T00:00:00.000Z`;

    const { data, error } = await supabase
        .from('profiles')
        .select('email, access_until')
        .eq('plan_type', 'trial')
        .gte('access_until', rangeStart)
        .lt('access_until', rangeEnd);

    if (error) {
        console.error('[daily-reminders] trialFeedbackRequest query failed:', error);
        return { sent: 0, error: 'trialFeedbackRequest' };
    }

    let sent = 0;
    for (const p of data ?? []) {
        if (!p.email) continue;
        const html = renderTemplate('lyst-vidguk_pislya_probnogo.html');
        const ok = await sendEmail(p.email, 'Поділіться враженнями про сервіс', html);
        if (ok) sent++;
    }
    return { sent };
}

// 14. Реактивація неактивних — 14 днів без входу (auth.users.last_sign_in_at,
// вбудоване поле Supabase Auth, оновлюється саме собою при кожному вході).
// tomorrow — це "сьогодні + 1", тому "14 днів тому" = addDays(tomorrow, -15).
// Порівнюємо точну дату входу, а не "менше ніж", щоб лист пішов рівно один раз —
// якщо людина не заходила й далі, дата останнього входу не зміниться і більше
// в жодне наступне вікно не потрапить.
export async function checkInactiveReactivation(tomorrow: string): Promise<CheckResult> {
    const targetDate = addDays(tomorrow, -15);
    const rangeStart = `${targetDate}T00:00:00.000Z`;
    const rangeEnd = `${addDays(targetDate, 1)}T00:00:00.000Z`;

    // Змінено: раніше бралась лише перша сторінка (1000 користувачів).
    // На господарствах із більшою кількістю акаунтів частина користувачів
    // ніколи не потрапляла під цю перевірку. Тепер проходимо сторінки, поки
    // Supabase не поверне порожню.
    const perPage = 1000;
    let page = 1;
    let sent = 0;

    for (; ;) {
        const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
        if (error) {
            console.error('[daily-reminders] inactiveReactivation listUsers failed:', error);
            return { sent, error: 'inactiveReactivation' };
        }
        if (data.users.length === 0) break;

        for (const u of data.users) {
            if (!u.email || !u.last_sign_in_at) continue;
            if (u.last_sign_in_at >= rangeStart && u.last_sign_in_at < rangeEnd) {
                const html = renderTemplate('lyst-reaktyvatsiya_neaktyvnykh.html');
                const ok = await sendEmail(u.email, 'Давно вас не бачили', html);
                if (ok) sent++;
            }
        }

        if (data.users.length < perPage) break;
        page++;
    }

    return { sent };
}

// 15. Ліміт поголів'я: лист платним користувачам, коли їхнє поголів'я підходить
// до 100 голів (тариф 150 грн) або перевищує його (тариф 250 грн).
// Додано: у цієї перевірки немає "дати події", тому, щоб лист не йшов щодня,
// рівень останнього надісланого листа зберігається в profiles.herd_notice_level
// (0 = нічого не надсилали, 1 = "наближаєтесь", 2 = "перевищило").
// Лист надсилається лише коли рівень став вищим за збережений. Якщо поголів'я
// впало нижче HERD_RESET_BELOW, рівень скидається в 0, і при новому зростанні
// лист піде знову. Дата (tomorrow) цій перевірці не потрібна, тому параметра немає.
const HERD_APPROACHING_FROM = 90;
const HERD_TARIFF_LIMIT = 100;
const HERD_RESET_BELOW = 80;

export async function checkHerdLimit(): Promise<CheckResult> {
    // Кількість голів по користувачах: окрема функція в базі, доступна лише service role
    const { data: counts, error: countsError } = await supabase.rpc('get_herd_counts_for_cron');
    if (countsError) {
        console.error('[daily-reminders] herdLimit counts failed:', countsError);
        return { sent: 0, error: 'herdLimit' };
    }
    const herdByUser = new Map<string, number>();
    for (const row of (counts ?? []) as { uid: string; herd_count: number }[]) {
        herdByUser.set(row.uid, Number(row.herd_count ?? 0));
    }

    // Лише платні користувачі: пробні, "засновники" та VIP не отримують листа про тариф
    const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, email, herd_notice_level')
        .eq('plan_type', 'paid');
    if (profilesError) {
        console.error('[daily-reminders] herdLimit profiles failed:', profilesError);
        return { sent: 0, error: 'herdLimit' };
    }

    let sent = 0;
    for (const p of profiles ?? []) {
        const herd = herdByUser.get(p.id) ?? 0;
        const stored = p.herd_notice_level ?? 0;

        // Поголів'я зменшилось: скидаємо рівень, щоб майбутнє зростання знову дало лист
        if (herd < HERD_RESET_BELOW && stored > 0) {
            const { error: resetError } = await supabase
                .from('profiles')
                .update({ herd_notice_level: 0 })
                .eq('id', p.id);
            if (resetError) console.error('[daily-reminders] herdLimit reset failed:', resetError);
            continue;
        }

        const level = herd > HERD_TARIFF_LIMIT ? 2 : herd >= HERD_APPROACHING_FROM ? 1 : 0;
        if (!p.email || level <= stored) continue;

        // Спочатку "займаємо" рівень в базі (з перевіркою старого значення), потім
        // надсилаємо лист. Так збій запису не призведе до листа щодня, а при збої
        // відправки рівень повертається назад і наступного дня спроба повториться.
        const { data: claimed, error: claimError } = await supabase
            .from('profiles')
            .update({ herd_notice_level: level })
            .eq('id', p.id)
            .eq('herd_notice_level', stored)
            .select('id');
        if (claimError || !claimed || claimed.length === 0) {
            if (claimError) console.error('[daily-reminders] herdLimit claim failed:', claimError);
            continue;
        }

        const html =
            level === 2
                ? renderTemplate('lyst-limit-perevyshcheno.html', { HERD: String(herd) })
                : renderTemplate('lyst-limit-nablyzhennya.html', { HERD: String(herd) });
        const subject =
            level === 2
                ? "Ваше поголів'я перевищило 100 голів"
                : 'Ваше господарство наближається до 100 голів';
        const ok = await sendEmail(p.email, subject, html);
        if (ok) {
            sent++;
        } else {
            const { error: revertError } = await supabase
                .from('profiles')
                .update({ herd_notice_level: stored })
                .eq('id', p.id);
            if (revertError) console.error('[daily-reminders] herdLimit revert failed:', revertError);
        }
    }
    return { sent };
}

export const ALL_CHECKS: Array<(tomorrow: string) => Promise<CheckResult>> = [
    checkControlMatings,
    checkExpectedBirths,
    checkRepeatControls,
    checkRepeatBirths,
    checkNestboxPrep,
    checkWeaning,
    checkSlaughter,
    checkTreatments,
    checkVaccinations,
    checkWeighing,
    checkTrialEndingSoon,
    checkTrialEndedToday,
    checkTrialFeedbackRequest,
    checkInactiveReactivation,
    // Додано: ліміт поголів'я (лист при 90+ та 100+ голів)
    checkHerdLimit,
];