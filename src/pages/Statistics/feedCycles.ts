// Розрахунок витрати корму по замісах (для племінного стада і для відгодівлі).
// Чиста логіка: без React і без запитів до бази, щоб її можна було
// перевірити тестами (feedCycles.test.ts).
//
// Принцип: заміс вважається використаним від дати його запису до дня перед
// наступним замісом того ж типу. Це оцінка: якщо новий заміс зроблено до того,
// як закінчився попередній, окремий цикл виглядатиме коротшим, а середнє
// по кількох циклах усе одно буде близьким до реальності.
//
// Племінне стадо: до дорослих додається молодняк у маточнику, коли він уже
// їсть твердий корм (з 21 доби життя до відлучення).
// Відгодівля: додатково рахується конверсія (кг корму на 1 кг приросту)
// за зважуваннями.

import {
  breedingIntervals,
  fatteningIntervals,
  overlapDays,
  toYmd,
  type FatteningRaw,
  type FeedMode,
  type FeedRawData,
  type Interval,
  type LitterRaw,
} from "./feedCalc";

// Цикл коротший за цю кількість діб не береться до порівняння й середнього
// (наприклад, два заміси підряд або запис, доданий вручну заднім числом).
export const MIN_RELIABLE_DAYS = 3;

// З якої доби життя кроленята в маточнику починають їсти твердий корм
// (орієнтир: з третього тижня, FAO).
export const KIT_SOLID_FEED_FROM_DAY = 21;

// Якщо дати відлучення в окролі немає, молодняк рахується в маточнику
// не довше цього віку (доби від народження), щоб не рахувався вічно.
export const KIT_MAX_NEST_DAYS = 45;

// Конверсію показуємо, лише якщо зважування покривають хоча б таку частку
// голово-діб заміса (інакше цифра була б випадковою).
export const MIN_FCR_COVERAGE = 0.5;

export interface FeedCycle {
  key: string;
  // Перший день циклу (дата заміса), формат YYYY-MM-DD
  start: string;
  // Останній день циклу; null, якщо цикл ще триває (наступного заміса немає)
  end: string | null;
  days: number;
  kg: number;
  // Середня кількість голів за дні циклу (разом із молодняком у маточнику)
  avgHeads: number | null;
  // З них дорослі і молодняк у маточнику (для відгодівлі avgKits = null)
  avgAdults: number | null;
  avgKits: number | null;
  kgPerHead: number | null;
  gPerHeadDay: number | null;
  // Сума "голово-діб" (голови × доби), потрібна для зваженого середнього
  headDays: number;
  ongoing: boolean;
  // true, якщо цикл завершений, достатньо довгий і є дані про голови
  reliable: boolean;
  // Зміна грамів на голову за добу відносно попереднього надійного циклу, %
  deltaPct: number | null;
  // Лише відгодівля: приріст за зваженими клітками, кг; null, якщо немає
  gainKg: number | null;
  // Частка голово-діб заміса, покрита зважуваннями, 0..100
  coveragePct: number | null;
  // Конверсія: кг корму на 1 кг приросту; null, якщо не вдалося порахувати
  fcr: number | null;
  // Лише племінне: скільки кроленят відлучено в дні цього заміса
  // і кг корму на одне відлучене кроленя (null, якщо відлучень не було)
  weanedKits: number | null;
  kgPerWeaned: number | null;
}

export interface FeedCyclesResult {
  // Від найновішого до найстарішого
  cycles: FeedCycle[];
  // Середнє г на голову за добу по надійних циклах (зважене по голово-днях)
  avgGPerHeadDay: number | null;
  reliableCount: number;
  // Середня конверсія по циклах, де її вдалося порахувати (лише відгодівля)
  avgFcr: number | null;
  // Середнє кг корму на відлучене кроленя по надійних замісах (лише племінне)
  avgKgPerWeaned: number | null;
}

const DAY_MS = 86400000;

function parseYmd(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Кількість діб від a до b (b - a)
function daysBetween(a: string, b: string): number {
  return Math.round((parseYmd(b).getTime() - parseYmd(a).getTime()) / DAY_MS);
}

function addDays(s: string, n: number): string {
  const d = parseYmd(s);
  d.setDate(d.getDate() + n);
  return toYmd(d);
}

const maxStr = (a: string, b: string) => (a > b ? a : b);
const minStr = (a: string, b: string) => (a < b ? a : b);

// Скільки "голово-діб" дали голови за проміжок [from, to] включно.
// Інтервали беруться з feedCalc.ts, тож голови рахуються так само, як
// у вигляді "По періодах".
function headDaysBetween(
  intervals: Interval[],
  from: string,
  to: string,
): number {
  return intervals.reduce((sum, i) => sum + i.n * overlapDays(i, from, to), 0);
}

// Молодняк у маточнику, що вже їсть твердий корм: від 21 доби життя
// до дня перед відлученням. Кількість голів = живих у окролі.
function kitIntervals(litters: LitterRaw[], today: string): Interval[] {
  const result: Interval[] = [];
  for (const l of litters) {
    const alive = Number(l.alive) || 0;
    if (!l.birth_date || alive <= 0) continue;
    const birth = l.birth_date.slice(0, 10);
    const s = addDays(birth, KIT_SOLID_FEED_FROM_DAY);
    const e = l.weaned_date
      ? addDays(l.weaned_date.slice(0, 10), -1)
      : minStr(today, addDays(birth, KIT_MAX_NEST_DAYS));
    if (s > e) continue;
    result.push({ s, e, n: alive });
  }
  return result;
}

// Скільки кроленят відлучено в проміжку [from, to] включно (за датою
// відлучення). Враховуються обидві клітки відлучення, якщо їх було дві.
function weanedBetween(litters: LitterRaw[], from: string, to: string): number {
  let total = 0;
  for (const l of litters) {
    if (!l.weaned_date) continue;
    const d = l.weaned_date.slice(0, 10);
    if (d < from || d > to) continue;
    total +=
      (Number(l.weaned_males) || 0) +
      (Number(l.weaned_females) || 0) +
      (Number(l.weaned_males_2) || 0) +
      (Number(l.weaned_females_2) || 0);
  }
  return total;
}

// ---- Конверсія корму (відгодівля) ----

interface WeighPoint {
  date: string;
  g: number;
}

// Партія відгодівлі = клітка + дата народження (як у feedCalc.ts: запис
// клітки розбивається при частковому забої, а партія та сама).
function batchKey(f: FatteningRaw): string | null {
  return f.birth_date ? `${f.cage_number}|${f.birth_date}` : null;
}

// Крива середньої ваги однієї голови для кожної партії
function buildWeightCurves(raw: FeedRawData): Map<string, WeighPoint[]> {
  const idToKey = new Map<string, string>();
  for (const f of raw.fattening) {
    const key = batchKey(f);
    if (f.id && key) idToKey.set(f.id, key);
  }

  // key -> date -> список ваг (щоб усереднити, якщо за день кілька записів)
  const grouped = new Map<string, Map<string, number[]>>();
  for (const w of raw.weighings) {
    if (w.weighing_type !== "fattening" || !w.fattening_id) continue;
    const key = idToKey.get(w.fattening_id);
    const g = Number(w.weight_g);
    if (!key || !Number.isFinite(g) || g <= 0) continue;
    const date = w.weighing_date.slice(0, 10);
    if (!grouped.has(key)) grouped.set(key, new Map());
    const byDate = grouped.get(key)!;
    byDate.set(date, [...(byDate.get(date) ?? []), g]);
  }

  const curves = new Map<string, WeighPoint[]>();
  for (const [key, byDate] of grouped) {
    const points = [...byDate.entries()]
      .map(([date, list]) => ({
        date,
        g: list.reduce((a, b) => a + b, 0) / list.length,
      }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    curves.set(key, points);
  }
  return curves;
}

// Приріст живої ваги всіх голів за проміжок [from, to] включно:
// між двома зважуваннями вага змінюється рівномірно, тож приріст за добу =
// різниця ваг / кількість діб між зважуваннями, помножена на голови того дня.
// Повертає приріст (кг) і голово-доби, які покриті зважуваннями.
function gainBetween(
  curves: Map<string, WeighPoint[]>,
  rowsByKey: Map<string, number[]>,
  intervals: Interval[],
  from: string,
  to: string,
): { gainKg: number; coveredHeadDays: number } {
  let gainKg = 0;
  let coveredHeadDays = 0;

  for (const [key, points] of curves) {
    if (points.length < 2) continue;
    const rows = rowsByKey.get(key) ?? [];

    for (let i = 0; i < points.length - 1; i++) {
      const d0 = points[i].date;
      const d1 = points[i + 1].date;
      // Відрізок покриває доби d0 <= d < d1
      const lo = maxStr(d0, from);
      const hi = minStr(addDays(d1, -1), to);
      if (lo > hi) continue;
      const slope = (points[i + 1].g - points[i].g) / daysBetween(d0, d1);

      for (let d = lo; d <= hi; d = addDays(d, 1)) {
        let heads = 0;
        for (const j of rows) {
          const iv = intervals[j];
          if (iv.s <= d && d <= iv.e) heads += iv.n;
        }
        gainKg += (heads * slope) / 1000;
        coveredHeadDays += heads;
      }
    }
  }
  return { gainKg, coveredHeadDays };
}

export function computeFeedCycles(
  raw: FeedRawData,
  mode: FeedMode,
  today: string,
): FeedCyclesResult {
  const mainIntervals =
    mode === "breeding"
      ? breedingIntervals(raw.rabbits, today)
      : fatteningIntervals(raw.fattening, today);
  const kitInts =
    mode === "breeding" ? kitIntervals(raw.litters ?? [], today) : [];

  // Дані для конверсії (тільки відгодівля)
  const curves = mode === "fattening" ? buildWeightCurves(raw) : null;
  const rowsByKey = new Map<string, number[]>();
  if (mode === "fattening") {
    raw.fattening.forEach((f, idx) => {
      const key = batchKey(f);
      if (!key) return;
      rowsByKey.set(key, [...(rowsByKey.get(key) ?? []), idx]);
    });
  }

  // Усі заміси цього типу, злиті по даті (два заміси в один день = один цикл)
  const kgByDate = new Map<string, number>();
  for (const r of raw.recipes) {
    if (r.mode !== mode) continue;
    const kg = Number(r.total_kg) || 0;
    if (kg <= 0) continue;
    const date = toYmd(new Date(r.created_at));
    kgByDate.set(date, (kgByDate.get(date) ?? 0) + kg);
  }

  const dates = [...kgByDate.keys()].sort();

  // Спочатку рахуємо від найстарішого до найновішого, щоб знати попередній цикл
  const chronological: FeedCycle[] = [];
  let prevReliableG: number | null = null;
  let sumKg = 0;
  let sumHeadDays = 0;
  let reliableCount = 0;
  let sumFcrFeed = 0;
  let sumFcrGain = 0;
  let sumWeanedKg = 0;
  let sumWeaned = 0;

  dates.forEach((start, i) => {
    const next = dates[i + 1];
    const ongoing = next === undefined;
    // Незавершений цикл: рахуємо до сьогодні (але не раніше дня заміса)
    const lastDay = ongoing
      ? today > start
        ? today
        : start
      : addDays(next, -1);
    const days = daysBetween(start, lastDay) + 1;
    const kg = kgByDate.get(start) ?? 0;

    const adultHeadDays = headDaysBetween(mainIntervals, start, lastDay);
    const kitHeadDays = headDaysBetween(kitInts, start, lastDay);
    const headDays = adultHeadDays + kitHeadDays;
    const avgHeads = headDays > 0 ? headDays / days : null;
    const gPerHeadDay = headDays > 0 ? (kg * 1000) / headDays : null;

    const reliable =
      !ongoing && days >= MIN_RELIABLE_DAYS && gPerHeadDay !== null;

    let deltaPct: number | null = null;
    if (reliable && gPerHeadDay !== null) {
      if (prevReliableG !== null && prevReliableG > 0) {
        deltaPct = ((gPerHeadDay - prevReliableG) / prevReliableG) * 100;
      }
      prevReliableG = gPerHeadDay;
      sumKg += kg;
      sumHeadDays += headDays;
      reliableCount += 1;
    }

    // Конверсія: лише завершений цикл відгодівлі. Корм ділиться пропорційно
    // тій частці голово-діб, яку покривають зважування.
    let gainKg: number | null = null;
    let coveragePct: number | null = null;
    let fcr: number | null = null;
    if (curves && !ongoing && headDays > 0) {
      const g = gainBetween(curves, rowsByKey, mainIntervals, start, lastDay);
      const share = g.coveredHeadDays / headDays;
      coveragePct = share * 100;
      if (g.coveredHeadDays > 0) gainKg = g.gainKg;
      if (share >= MIN_FCR_COVERAGE && g.gainKg > 0) {
        const feedKg = kg * share;
        fcr = feedKg / g.gainKg;
        if (reliable) {
          sumFcrFeed += feedKg;
          sumFcrGain += g.gainKg;
        }
      }
    }

    // Конверсія племінного: кг корму на одне відлучене кроленя. Лише для
    // завершених циклів; для незавершеного відлучення ще можуть з'явитися.
    let weanedKits: number | null = null;
    let kgPerWeaned: number | null = null;
    if (mode === "breeding" && !ongoing) {
      const weaned = weanedBetween(raw.litters ?? [], start, lastDay);
      weanedKits = weaned;
      if (weaned > 0) kgPerWeaned = kg / weaned;
      if (reliable) {
        sumWeanedKg += kg;
        sumWeaned += weaned;
      }
    }

    chronological.push({
      key: start,
      start,
      end: ongoing ? null : lastDay,
      days,
      kg,
      avgHeads,
      avgAdults: headDays > 0 ? adultHeadDays / days : null,
      avgKits: mode === "breeding" && headDays > 0 ? kitHeadDays / days : null,
      kgPerHead: avgHeads !== null ? kg / avgHeads : null,
      // Для триваючого циклу грами на голову не показуємо: корм ще не з'їдено
      // повністю, цифра вийшла б заниженою.
      gPerHeadDay: ongoing ? null : gPerHeadDay,
      headDays,
      ongoing,
      reliable,
      deltaPct,
      gainKg,
      coveragePct,
      fcr,
      weanedKits,
      kgPerWeaned,
    });
  });

  return {
    cycles: chronological.reverse(),
    avgGPerHeadDay: sumHeadDays > 0 ? (sumKg * 1000) / sumHeadDays : null,
    reliableCount,
    avgFcr: sumFcrGain > 0 ? sumFcrFeed / sumFcrGain : null,
    avgKgPerWeaned: sumWeaned > 0 ? sumWeanedKg / sumWeaned : null,
  };
}
