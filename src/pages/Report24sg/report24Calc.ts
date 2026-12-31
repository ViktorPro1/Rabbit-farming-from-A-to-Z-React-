// Розрахунок показників для зведення 24-сг (кролі).
// period: "2026-12" (місяць) або "2026" (рік)

export interface Heads {
  males?: number | null;
  females?: number | null;
  unknown?: number | null;
}
export interface LitterInput {
  birth_date: string | null;
  total_born: number | null;
  alive: number | null;
  dead?: number | null;
  weaned_date?: string | null;
  failure_type?: string | null;
}
export interface SlaughterInput extends Heads {
  cage_number?: string | null;
  birth_date?: string | null;
  slaughtered_at: string | null;
  live_weight_kg?: number | null;
  carcass_weight_kg?: number | null;
}
export interface SaleInput extends Heads {
  sold_at: string | null;
}
export interface DeathInput extends Heads {
  cage_number?: string | null;
  died_at: string;
  weight_kg: number | null;
}
// Додано: записи з розділу «Зважування» (вага одного кроля в грамах)
export interface WeighingInput {
  weighing_date: string;
  weight_g: number;
  weighing_type: string | null;
  is_final: boolean | null;
  rabbit_id: string | null;
  fattening_id: string | null;
  litter_label: string | null;
}
export interface RegistryInput {
  id?: string;
  is_active: boolean;
  archive_reason: string | null;
  archive_date: string | null;
}
export interface QuarantineInput {
  rabbit_id: string | null;
  is_active: boolean;
  result: string | null;
  end_date: string | null;
  moved_date: string | null;
}

export interface ReportData {
  litters: LitterInput[];
  slaughtered: SlaughterInput[];
  sales: SaleInput[];
  deaths: DeathInput[];
  registry: RegistryInput[];
  quarantine: QuarantineInput[];
  activeFattening: Heads[];
  // Додано: зважування та дані кліток, щоб прив'язати їх до забою й падежу
  weighings: WeighingInput[];
  cages: { id: string; cage_number: string | null; birth_date: string | null }[];
  headsByFattening: Record<string, number>;
}

// Кроленя без дати відлучення вважаємо в гнізді не довше цього строку
const NEST_DAYS = 60;

const num = (v: unknown) => Number(v) || 0;
export const heads = (h: Heads) =>
  num(h.males) + num(h.females) + num(h.unknown);

// Маса з кількох записів: сума та кількість голів, для яких її вказано
function weighted<T>(
  rows: T[],
  weight: (r: T) => number | null | undefined,
  count: (r: T) => number,
) {
  const filled = rows.filter((r) => num(weight(r)) > 0);
  return {
    kg: filled.reduce((s, r) => s + num(weight(r)), 0),
    heads: filled.reduce((s, r) => s + count(r), 0),
  };
}

// Зважування, старіше за цей строк, для маси при забої чи падежі не беремо
const FRESH_DAYS = 35;

const daysBetween = (from: string, to: string) =>
  (Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 86400000;

// Остання вага (кг на голову) не пізніше вказаної дати
function lastWeight(
  rows: WeighingInput[],
  date: string,
  match: (w: WeighingInput) => boolean,
  maxDays = FRESH_DAYS,
) {
  let best: WeighingInput | null = null;
  for (const w of rows) {
    const age = daysBetween(w.weighing_date, date);
    if (age < 0 || age > maxDays || !match(w)) continue;
    if (!best || w.weighing_date > best.weighing_date) best = w;
  }
  return best ? num(best.weight_g) / 1000 : 0;
}

// Приріст: різниця між сусідніми зважуваннями, віднесена на дату пізнішого.
// У відгодівлі множиться на кількість голів у клітці, у племінних записах
// рахується лише зважений кролик.
function buildGain(data: ReportData, inPeriod: (d: string) => boolean) {
  const series = new Map<string, WeighingInput[]>();
  data.weighings.forEach((w) => {
    const id = w.weighing_type === "fattening" ? w.fattening_id : w.rabbit_id;
    const key = `${w.weighing_type}|${id || w.litter_label}`;
    series.set(key, [...(series.get(key) || []), w]);
  });

  let kg = 0;
  let headsCount = 0;
  series.forEach((list) => {
    const sorted = [...list].sort((a, b) =>
      a.weighing_date.localeCompare(b.weighing_date),
    );
    const count =
      sorted[0].weighing_type === "fattening"
        ? data.headsByFattening[sorted[0].fattening_id || ""] || 0
        : 1;
    if (!count) return;
    let used = false;
    for (let i = 1; i < sorted.length; i++) {
      // Після фінального зважування в клітці починається нова партія
      if (sorted[i - 1].is_final || !inPeriod(sorted[i].weighing_date)) continue;
      kg +=
        ((num(sorted[i].weight_g) - num(sorted[i - 1].weight_g)) * count) / 1000;
      used = true;
    }
    if (used) headsCount += count;
  });
  return { kg, heads: headsCount };
}

export function buildReport(data: ReportData, period: string) {
  const inPeriod = (d: string | null | undefined) =>
    !!d && d.startsWith(period);
  const sum = <T>(rows: T[], f: (r: T) => number) =>
    rows.reduce((s, r) => s + f(r), 0);

  const litters = data.litters.filter((l) => inPeriod(l.birth_date));
  const slaughtered = data.slaughtered.filter((c) =>
    inPeriod(c.slaughtered_at),
  );
  const sales = data.sales.filter((s) => inPeriod(s.sold_at));
  const deaths = data.deaths.filter((d) => inPeriod(d.died_at));
  const exits = (reason: string) =>
    data.registry.filter(
      (r) => r.archive_reason === reason && inPeriod(r.archive_date),
    ).length;
  // Карантинні без картки в реєстрі (з карткою вже пораховані через архів)
  const quarantineDied = data.quarantine.filter(
    (q) =>
      !q.rabbit_id &&
      q.result === "died" &&
      inPeriod(q.end_date || q.moved_date),
  ).length;
  const quarantineSlaughter = data.quarantine.filter(
    (q) =>
      !q.rabbit_id &&
      q.result === "slaughter" &&
      inPeriod(q.end_date || q.moved_date),
  ).length;

  // Забій: маса, введена під час забою; якщо її немає, то за зважуванням
  const cageKey = (id: string | null) => {
    const c = data.cages.find((x) => x.id === id);
    return c ? `${c.cage_number}|${c.birth_date}` : "";
  };
  const liveWeight = { kg: 0, heads: 0, fromWeighing: 0 };
  const diedWeight = { kg: 0, heads: 0, fromWeighing: 0 };
  const add = (
    total: typeof liveWeight,
    kg: number,
    count: number,
    estimated: boolean,
  ) => {
    if (kg <= 0) return;
    total.kg += kg;
    total.heads += count;
    if (estimated) total.fromWeighing += count;
  };

  slaughtered.forEach((c) => {
    if (num(c.live_weight_kg) > 0) {
      add(liveWeight, num(c.live_weight_kg), heads(c), false);
      return;
    }
    const key = `${c.cage_number}|${c.birth_date}`;
    const one = lastWeight(
      data.weighings,
      c.slaughtered_at || "",
      (w) => !!w.fattening_id && cageKey(w.fattening_id) === key,
    );
    add(liveWeight, one * heads(c), heads(c), true);
  });

  deaths.forEach((d) => {
    if (num(d.weight_kg) > 0) {
      add(diedWeight, num(d.weight_kg), heads(d), false);
      return;
    }
    const one = lastWeight(data.weighings, d.died_at, (w) => {
      const c = data.cages.find((x) => x.id === w.fattening_id);
      return (c?.cage_number || "").trim() === (d.cage_number || "").trim();
    });
    add(diedWeight, one * heads(d), heads(d), true);
  });

  // Кролі з реєстру (архів): вага з їхнього останнього зважування
  data.registry.forEach((r) => {
    if (!r.id || !inPeriod(r.archive_date)) return;
    if (r.archive_reason !== "died" && r.archive_reason !== "slaughter") return;
    const one = lastWeight(
      data.weighings,
      r.archive_date || "",
      (w) => w.rabbit_id === r.id,
    );
    add(r.archive_reason === "died" ? diedWeight : liveWeight, one, 1, true);
  });

  return {
    born: sum(litters, (l) => num(l.total_born)),
    alive: sum(litters, (l) => num(l.alive)),
    bornDead: sum(litters, (l) => num(l.dead)),
    slaughtered:
      sum(slaughtered, heads) + exits("slaughter") + quarantineSlaughter,
    liveWeight,
    carcassWeight: weighted(slaughtered, (c) => c.carcass_weight_kg, heads),
    diedFattening: sum(deaths, heads),
    diedOther: exits("died") + quarantineDied,
    // Загиблі в архіві без дати не потрапляють у жоден період
    diedUndated: data.registry.filter(
      (r) => r.archive_reason === "died" && !r.archive_date,
    ).length,
    diedWeight,
    gain: buildGain(data, (d) => inPeriod(d)),
    sold: sum(sales, heads) + exits("sold"),
  };
}

// Поголів'я на сьогодні (минулі дати за наявними записами не відновити)
export function buildStock(data: ReportData, today: string) {
  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() - NEST_DAYS);
  const from = limit.toISOString().slice(0, 10);

  const registry = data.registry.filter((r) => r.is_active).length;
  const quarantine = data.quarantine.filter((q) => q.is_active).length;
  const fattening = data.activeFattening.reduce((s, c) => s + heads(c), 0);
  const nest = data.litters
    .filter(
      (l) =>
        !l.weaned_date &&
        !l.failure_type &&
        !!l.birth_date &&
        l.birth_date >= from,
    )
    .reduce((s, l) => s + num(l.alive), 0);

  return {
    registry,
    quarantine,
    fattening,
    nest,
    total: registry + quarantine + fattening + nest,
  };
}