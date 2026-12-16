import { describe, expect, it } from "vitest";
import { computeFeedCycles, MIN_RELIABLE_DAYS } from "./feedCycles";
import type {
  FatteningRaw,
  FeedRawData,
  LitterRaw,
  MatingRaw,
  RabbitRaw,
  RecipeRaw,
  WeighingRaw,
} from "./feedCalc";

const TODAY = "2026-12-15";

function rabbit(over: Partial<RabbitRaw> = {}): RabbitRaw {
  return {
    created_at: "2026-01-01T10:00:00",
    is_active: true,
    archive_date: null,
    ...over,
  };
}

function recipe(
  date: string,
  kg: number,
  mode: RecipeRaw["mode"] = "breeding",
): RecipeRaw {
  return { created_at: `${date}T12:00:00`, mode, total_kg: kg };
}

function cage(over: Partial<FatteningRaw> = {}): FatteningRaw {
  return {
    cage_number: "1",
    birth_date: "2026-09-01",
    created_at: "2026-10-01T10:00:00",
    is_active: true,
    slaughtered_at: null,
    slaughter_date: null,
    males: 0,
    females: 0,
    unknown: 0,
    ...over,
  };
}

function data(
  recipes: RecipeRaw[],
  rabbits: RabbitRaw[],
  fattening: FatteningRaw[] = [],
): FeedRawData {
  return { recipes, rabbits, fattening, weighings: [] };
}

describe("computeFeedCycles: племінне стадо", () => {
  it("рахує г на голову за добу для завершеного циклу", () => {
    // 24 кг, 10 голів, 20 діб (з 01.11 по 20.11 включно)
    const raw = data(
      [recipe("2026-11-01", 24), recipe("2026-11-21", 24)],
      Array.from({ length: 10 }, () => rabbit()),
    );
    const res = computeFeedCycles(raw, "breeding", TODAY);
    const done = res.cycles.find((c) => c.start === "2026-11-01");
    expect(done?.days).toBe(20);
    expect(done?.avgHeads).toBe(10);
    // 24000 г / (10 голів × 20 діб) = 120
    expect(done?.gPerHeadDay).toBeCloseTo(120, 5);
    expect(done?.kgPerHead).toBeCloseTo(2.4, 5);
    expect(done?.reliable).toBe(true);
  });

  it("останній цикл триває, г на голову для нього не рахується", () => {
    const raw = data([recipe("2026-12-10", 24)], [rabbit()]);
    const [only] = computeFeedCycles(raw, "breeding", TODAY).cycles;
    expect(only.ongoing).toBe(true);
    expect(only.end).toBeNull();
    expect(only.gPerHeadDay).toBeNull();
    expect(only.reliable).toBe(false);
    expect(only.days).toBe(6);
  });

  it("ігнорує заміси відгодівлі", () => {
    const raw = data(
      [recipe("2026-11-01", 24, "fattening"), recipe("2026-11-10", 12)],
      [rabbit()],
    );
    const res = computeFeedCycles(raw, "breeding", TODAY);
    expect(res.cycles).toHaveLength(1);
    expect(res.cycles[0].kg).toBe(12);
  });

  it("зливає два заміси в один день в один цикл", () => {
    const raw = data(
      [
        recipe("2026-11-01", 10),
        recipe("2026-11-01", 14),
        recipe("2026-11-11", 24),
      ],
      [rabbit()],
    );
    const res = computeFeedCycles(raw, "breeding", TODAY);
    const first = res.cycles.find((c) => c.start === "2026-11-01");
    expect(first?.kg).toBe(24);
    expect(first?.days).toBe(10);
  });

  it("враховує зміну кількості голів усередині циклу", () => {
    // Один кролик заархівований 10.11, тобто був 10 діб із 20
    const raw = data(
      [recipe("2026-11-01", 30), recipe("2026-11-21", 30)],
      [rabbit(), rabbit({ is_active: false, archive_date: "2026-11-10" })],
    );
    const first = computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    // голово-доби: 20 + 10 = 30; середнє голів 1.5; 30000 / 30 = 1000 г
    expect(first?.headDays).toBe(30);
    expect(first?.avgHeads).toBeCloseTo(1.5, 5);
    expect(first?.gPerHeadDay).toBeCloseTo(1000, 5);
  });

  it("порівнює з попереднім надійним циклом і рахує зважене середнє", () => {
    const raw = data(
      [
        recipe("2026-10-01", 20), // 10 діб, 1 голова: 2000 г/добу
        recipe("2026-10-11", 24), // 10 діб, 1 голова: 2400 г/добу
        recipe("2026-10-21", 24), // триває
      ],
      [rabbit()],
    );
    const res = computeFeedCycles(raw, "breeding", TODAY);
    const byStart = Object.fromEntries(res.cycles.map((c) => [c.start, c]));
    expect(byStart["2026-10-01"].deltaPct).toBeNull();
    expect(byStart["2026-10-11"].deltaPct).toBeCloseTo(20, 5);
    expect(res.reliableCount).toBe(2);
    // (20000 + 24000) г / (10 + 10) голово-діб = 2200
    expect(res.avgGPerHeadDay).toBeCloseTo(2200, 5);
  });

  it("короткий цикл не потрапляє в порівняння й середнє", () => {
    const raw = data(
      [
        recipe("2026-10-01", 5),
        recipe("2026-10-02", 24),
        recipe("2026-10-22", 24),
      ],
      [rabbit()],
    );
    const res = computeFeedCycles(raw, "breeding", TODAY);
    const short = res.cycles.find((c) => c.start === "2026-10-01");
    expect(short?.days).toBeLessThan(MIN_RELIABLE_DAYS);
    expect(short?.reliable).toBe(false);
    expect(res.reliableCount).toBe(1);
  });

  it("без замісів повертає порожній результат", () => {
    const res = computeFeedCycles(data([], [rabbit()]), "breeding", TODAY);
    expect(res.cycles).toEqual([]);
    expect(res.avgGPerHeadDay).toBeNull();
  });

  it("без голів у реєстрі не ділить на нуль", () => {
    const raw = data([recipe("2026-11-01", 24), recipe("2026-11-11", 24)], []);
    const first = computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.avgHeads).toBeNull();
    expect(first?.gPerHeadDay).toBeNull();
    expect(first?.reliable).toBe(false);
  });
});

describe("computeFeedCycles: відгодівля", () => {
  it("рахує голови з карток відгодівлі (самці + самки + невідомо)", () => {
    // Клітка 17 голів (8 + 7 + 2) з 01.10, цикл 10 діб, 17 кг
    const raw = data(
      [
        recipe("2026-11-01", 17, "fattening"),
        recipe("2026-11-11", 17, "fattening"),
      ],
      [],
      [cage({ males: 8, females: 7, unknown: 2 })],
    );
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.avgHeads).toBe(17);
    // 17000 г / (17 голів × 10 діб) = 100 г
    expect(first?.gPerHeadDay).toBeCloseTo(100, 5);
  });

  it("ігнорує заміси племінного", () => {
    const raw = data(
      [recipe("2026-11-01", 24), recipe("2026-11-05", 10, "fattening")],
      [rabbit()],
      [cage({ males: 5 })],
    );
    const res = computeFeedCycles(raw, "fattening", TODAY);
    expect(res.cycles).toHaveLength(1);
    expect(res.cycles[0].kg).toBe(10);
  });

  it("після забою клітки голови більше не рахуються", () => {
    // 10 голів до 05.11 включно: у циклі 01.11-10.11 це 5 діб із 10
    const raw = data(
      [
        recipe("2026-11-01", 10, "fattening"),
        recipe("2026-11-11", 10, "fattening"),
      ],
      [],
      [
        cage({
          males: 10,
          is_active: false,
          slaughtered_at: "2026-11-05",
        }),
      ],
    );
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.headDays).toBe(50);
    expect(first?.avgHeads).toBeCloseTo(5, 5);
  });
});

function litter(over: Partial<LitterRaw> = {}): LitterRaw {
  return {
    birth_date: "2026-10-01",
    alive: 8,
    weaned_date: "2026-11-05",
    ...over,
  };
}

function weighing(
  fattening_id: string,
  date: string,
  g: number,
  type: WeighingRaw["weighing_type"] = "fattening",
): WeighingRaw {
  return {
    fattening_id,
    weighing_date: date,
    weight_g: g,
    weighing_type: type,
  };
}

describe("computeFeedCycles: приплід у маточнику", () => {
  it("додає молодняк від 21 доби життя до дня перед відлученням", () => {
    // Народились 01.10: їдять твердий корм з 22.10; відлучені 05.11, тож
    // останній день у маточнику 04.11. У циклі 01.11-10.11 це 4 доби × 8 голів.
    const raw = {
      ...data([recipe("2026-11-01", 10), recipe("2026-11-11", 10)], [rabbit()]),
      litters: [litter()],
    };
    const first = computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    // голово-доби: дорослі 10 + молодняк 32 = 42
    expect(first?.headDays).toBe(42);
    expect(first?.avgAdults).toBeCloseTo(1, 5);
    expect(first?.avgKits).toBeCloseTo(3.2, 5);
    expect(first?.gPerHeadDay).toBeCloseTo(10000 / 42, 5);
  });

  it("без дати відлучення обмежує перебування в маточнику віком", () => {
    // Народились 20.10, відлучення не записано: твердий корм з 10.11,
    // у маточнику не довше 45 діб (до 04.12). У циклі 01.11-20.11: 11 діб × 4
    const raw = {
      ...data([recipe("2026-11-01", 10), recipe("2026-11-21", 10)], [rabbit()]),
      litters: [
        litter({ birth_date: "2026-10-20", alive: 4, weaned_date: null }),
      ],
    };
    const first = computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.avgKits).toBeCloseTo(44 / 20, 5);
  });

  it("окрол без живих або без дати народження не враховується", () => {
    const raw = {
      ...data([recipe("2026-11-01", 10), recipe("2026-11-11", 10)], [rabbit()]),
      litters: [litter({ alive: 0 }), litter({ birth_date: null })],
    };
    const first = computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.avgKits).toBe(0);
    expect(first?.headDays).toBe(10);
  });

  it("для відгодівлі приплід не додається", () => {
    const raw = {
      ...data(
        [
          recipe("2026-11-01", 10, "fattening"),
          recipe("2026-11-11", 10, "fattening"),
        ],
        [],
        [cage({ males: 10 })],
      ),
      litters: [litter()],
    };
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.avgKits).toBeNull();
    expect(first?.headDays).toBe(100);
  });
});

describe("computeFeedCycles: конверсія відгодівлі", () => {
  const recipes = [
    recipe("2026-11-01", 30, "fattening"),
    recipe("2026-11-11", 30, "fattening"),
  ];
  const cages = [cage({ id: "c1", males: 10 })];

  it("рахує кг корму на 1 кг приросту за зважуваннями", () => {
    // 10 голів ростуть на 100 г за добу: за 10 діб приріст 10 кг, корм 30 кг
    const raw = {
      ...data(recipes, [], cages),
      weighings: [
        weighing("c1", "2026-11-01", 1000),
        weighing("c1", "2026-11-11", 2000),
      ],
    };
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.gainKg).toBeCloseTo(10, 5);
    expect(first?.coveragePct).toBeCloseTo(100, 5);
    expect(first?.fcr).toBeCloseTo(3, 5);
  });

  it("при половинному покритті ділить корм пропорційно", () => {
    // Зважування покривають 5 діб із 10: корм 15 кг, приріст 5 кг, конверсія та сама
    const raw = {
      ...data(recipes, [], cages),
      weighings: [
        weighing("c1", "2026-11-06", 1000),
        weighing("c1", "2026-11-16", 2000),
      ],
    };
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.coveragePct).toBeCloseTo(50, 5);
    expect(first?.fcr).toBeCloseTo(3, 5);
  });

  it("при малому покритті конверсію не показує", () => {
    // Покрито лише 2 доби із 10 (20%): менше порогу
    const raw = {
      ...data(recipes, [], cages),
      weighings: [
        weighing("c1", "2026-11-09", 1000),
        weighing("c1", "2026-11-12", 1300),
      ],
    };
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.coveragePct).toBeCloseTo(20, 5);
    expect(first?.fcr).toBeNull();
  });

  it("без зважувань або з одним зважуванням конверсії немає", () => {
    const none = computeFeedCycles(
      data(recipes, [], cages),
      "fattening",
      TODAY,
    ).cycles.find((c) => c.start === "2026-11-01");
    expect(none?.fcr).toBeNull();
    expect(none?.gainKg).toBeNull();

    const single = computeFeedCycles(
      {
        ...data(recipes, [], cages),
        weighings: [weighing("c1", "2026-11-05", 1500)],
      },
      "fattening",
      TODAY,
    ).cycles.find((c) => c.start === "2026-11-01");
    expect(single?.fcr).toBeNull();
  });

  it("ігнорує зважування племінних кролів", () => {
    const raw = {
      ...data(recipes, [], cages),
      weighings: [
        weighing("c1", "2026-11-01", 1000, "breeding"),
        weighing("c1", "2026-11-11", 2000, "breeding"),
      ],
    };
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.fcr).toBeNull();
  });

  it("не рахує конверсію, якщо ваги впали (приріст не додатний)", () => {
    const raw = {
      ...data(recipes, [], cages),
      weighings: [
        weighing("c1", "2026-11-01", 2000),
        weighing("c1", "2026-11-11", 1500),
      ],
    };
    const first = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );
    expect(first?.fcr).toBeNull();
  });

  it("середня конверсія зважується по приросту", () => {
    const raw = {
      ...data(
        [
          recipe("2026-11-01", 30, "fattening"),
          recipe("2026-11-11", 40, "fattening"),
          recipe("2026-11-21", 10, "fattening"),
        ],
        [],
        cages,
      ),
      weighings: [
        weighing("c1", "2026-11-01", 1000),
        weighing("c1", "2026-11-21", 3000),
      ],
    };
    const res = computeFeedCycles(raw, "fattening", TODAY);
    // кожен із двох завершених циклів: приріст 10 кг; корм 30 і 40 кг
    expect(res.avgFcr).toBeCloseTo(70 / 20, 5);
  });
});

describe("computeFeedCycles: конверсія племінного (кг корму на відлучене кроленя)", () => {
  const recipes = [
    recipe("2026-11-01", 24),
    recipe("2026-11-11", 24),
    recipe("2026-11-21", 24),
  ];

  it("ділить корм на кількість відлучених у дні заміса", () => {
    const raw = {
      ...data(recipes, [rabbit()]),
      litters: [
        // 3 + 4 + 1 + 0 = 8 відлучено 05.11 (у першому циклі)
        litter({
          weaned_date: "2026-11-05",
          weaned_males: 3,
          weaned_females: 4,
          weaned_males_2: 1,
          weaned_females_2: 0,
        }),
        // відлучено 15.11 (у другому циклі), не в першому
        litter({
          weaned_date: "2026-11-15",
          weaned_males: 2,
          weaned_females: 2,
        }),
      ],
    };
    const byStart = Object.fromEntries(
      computeFeedCycles(raw, "breeding", TODAY).cycles.map((c) => [c.start, c]),
    );
    expect(byStart["2026-11-01"].weanedKits).toBe(8);
    expect(byStart["2026-11-01"].kgPerWeaned).toBeCloseTo(3, 5);
    expect(byStart["2026-11-11"].weanedKits).toBe(4);
    expect(byStart["2026-11-11"].kgPerWeaned).toBeCloseTo(6, 5);
  });

  it("без відлучень у циклі показника немає, але цикл лишається в середньому", () => {
    const raw = {
      ...data(recipes, [rabbit()]),
      litters: [
        litter({
          weaned_date: "2026-11-05",
          weaned_males: 4,
          weaned_females: 4,
        }),
      ],
    };
    const res = computeFeedCycles(raw, "breeding", TODAY);
    const second = res.cycles.find((c) => c.start === "2026-11-11");
    expect(second?.weanedKits).toBe(0);
    expect(second?.kgPerWeaned).toBeNull();
    // Середнє зважене: (24 + 24) кг / 8 відлучених = 6
    expect(res.avgKgPerWeaned).toBeCloseTo(6, 5);
  });

  it("для незавершеного циклу і для відгодівлі не рахується", () => {
    const raw = {
      ...data(recipes, [rabbit()], [cage({ males: 5 })]),
      litters: [
        litter({
          weaned_date: "2026-11-25",
          weaned_males: 4,
          weaned_females: 4,
        }),
      ],
    };
    const breeding = computeFeedCycles(raw, "breeding", TODAY).cycles;
    const ongoing = breeding.find((c) => c.ongoing);
    expect(ongoing?.weanedKits).toBeNull();
    expect(ongoing?.kgPerWeaned).toBeNull();

    const fattening = computeFeedCycles(
      {
        ...raw,
        recipes: [
          recipe("2026-11-01", 10, "fattening"),
          recipe("2026-11-11", 10, "fattening"),
        ],
      },
      "fattening",
      TODAY,
    ).cycles;
    expect(fattening[fattening.length - 1].weanedKits).toBeNull();
  });
});

function mating(over: Partial<MatingRaw> = {}): MatingRaw {
  return {
    id: "m1",
    mating_date: "2026-10-20",
    expected_birth: "2026-11-20",
    is_archived: false,
    ...over,
  };
}

describe("computeFeedCycles: вагітні й годуючі крільчихи", () => {
  const recipes = [recipe("2026-11-01", 24), recipe("2026-11-11", 24)];
  const first = (raw: FeedRawData) =>
    computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );

  it("рахує вагітність від злучки до дня перед окролом", () => {
    // Злучка 20.10, окріл 20.11: вагітна всі 10 діб циклу 01.11-10.11
    const raw = {
      ...data(recipes, [rabbit()]),
      matings: [mating()],
      litters: [
        litter({
          mating_id: "m1",
          birth_date: "2026-11-20",
          weaned_date: null,
        }),
      ],
    };
    expect(first(raw)?.avgPregnant).toBeCloseTo(1, 5);
    expect(first(raw)?.avgNursing).toBe(0);
  });

  it("рахує годування від окролу до відлучення", () => {
    // Окріл 05.11, відлучення 20.11: у циклі 01.11-10.11 годує 6 діб із 10
    const raw = {
      ...data(recipes, [rabbit()]),
      matings: [mating({ mating_date: "2026-10-05" })],
      litters: [
        litter({
          mating_id: "m1",
          birth_date: "2026-11-05",
          weaned_date: "2026-11-20",
        }),
      ],
    };
    expect(first(raw)?.avgNursing).toBeCloseTo(0.6, 5);
    // Вагітна 05.10 - 04.11: 4 доби циклу (01-04.11)
    expect(first(raw)?.avgPregnant).toBeCloseTo(0.4, 5);
  });

  it("злучка без окролу вважається вагітною до очікуваного окролу", () => {
    const raw = {
      ...data(recipes, [rabbit()]),
      matings: [
        mating({ mating_date: "2026-11-05", expected_birth: "2026-12-06" }),
      ],
      litters: [],
    };
    // 05.11 - 10.11: 6 діб із 10
    expect(first(raw)?.avgPregnant).toBeCloseTo(0.6, 5);
  });

  it("архівна злучка без окролу, невдалий окрол і підозрілі дати ігноруються", () => {
    const raw = {
      ...data(recipes, [rabbit()]),
      matings: [
        mating({ id: "a", mating_date: "2026-11-02", is_archived: true }),
        mating({ id: "b", mating_date: "2026-10-20" }),
        mating({ id: "c", mating_date: "2026-08-01" }),
      ],
      litters: [
        // невдала злучка: порожня, без народження
        litter({
          mating_id: "b",
          birth_date: null,
          failure_type: "empty",
          weaned_date: null,
        }),
        // окріл із занадто давньою датою злучки (понад 40 діб): помилка в даних
        litter({ mating_id: "c", birth_date: "2026-11-05", alive: 0 }),
      ],
    };
    expect(first(raw)?.avgPregnant).toBe(0);
    expect(first(raw)?.avgNursing).toBe(0);
  });

  it("повторна злучка після окролу бере дату з самого окролу", () => {
    // Попередній окріл уже відбувся, нова злучка 03.11 (в окролі без народження)
    const raw = {
      ...data(recipes, [rabbit()]),
      matings: [mating({ mating_date: "2026-09-01" })],
      litters: [
        litter({
          mating_id: "m1",
          birth_date: null,
          alive: 0,
          weaned_date: null,
          litter_mating_date: "2026-11-03",
          litter_expected_birth: "2026-12-04",
        }),
      ],
    };
    // 03.11 - 10.11: 8 діб із 10
    expect(first(raw)?.avgPregnant).toBeCloseTo(0.8, 5);
  });

  it("для відгодівлі вагітних і годуючих немає", () => {
    const raw = {
      ...data(
        [
          recipe("2026-11-01", 10, "fattening"),
          recipe("2026-11-11", 10, "fattening"),
        ],
        [],
        [cage({ males: 5 })],
      ),
      matings: [mating()],
    };
    const c = computeFeedCycles(raw, "fattening", TODAY).cycles.find(
      (x) => x.start === "2026-11-01",
    );
    expect(c?.avgPregnant).toBeNull();
    expect(c?.avgNursing).toBeNull();
  });
});

describe("computeFeedCycles: конверсія племінного за вагою", () => {
  const recipes = [recipe("2026-11-01", 24), recipe("2026-11-11", 24)];
  const herd = [rabbit({ id: "r1" })];

  function breedingWeighing(
    id: string,
    date: string,
    g: number,
    type: WeighingRaw["weighing_type"] = "breeding",
  ): WeighingRaw {
    return {
      rabbit_id: id,
      weighing_date: date,
      weight_g: g,
      weighing_type: type,
    };
  }

  const first = (raw: FeedRawData) =>
    computeFeedCycles(raw, "breeding", TODAY).cycles.find(
      (c) => c.start === "2026-11-01",
    );

  it("рахує кг корму на 1 кг приросту племінного за зважуваннями", () => {
    // Один кролик росте на 50 г за добу: за 10 діб +0,5 кг, корм 24 кг
    const raw = {
      ...data(recipes, herd),
      weighings: [
        breedingWeighing("r1", "2026-11-01", 4000),
        breedingWeighing("r1", "2026-11-11", 4500),
      ],
    };
    const c = first(raw);
    expect(c?.gainKg).toBeCloseTo(0.5, 5);
    expect(c?.coveragePct).toBeCloseTo(100, 5);
    expect(c?.fcr).toBeCloseTo(48, 5);
  });

  it("не рахує, якщо вага не росте (дорослі племінні)", () => {
    const raw = {
      ...data(recipes, herd),
      weighings: [
        breedingWeighing("r1", "2026-11-01", 4500),
        breedingWeighing("r1", "2026-11-11", 4400),
      ],
    };
    expect(first(raw)?.fcr).toBeNull();
  });

  it("ігнорує зважування відгодівлі й записи без кролика", () => {
    const raw = {
      ...data(recipes, herd),
      weighings: [
        breedingWeighing("r1", "2026-11-01", 4000, "fattening"),
        breedingWeighing("r1", "2026-11-11", 4500, "fattening"),
        breedingWeighing("", "2026-11-01", 4000),
        breedingWeighing("", "2026-11-11", 4500),
      ],
    };
    expect(first(raw)?.fcr).toBeNull();
    expect(first(raw)?.gainKg).toBeNull();
  });

  it("при малому покритті зважуваннями не показує конверсію", () => {
    // Двоє племінних, зважений лише один: покриття 50% голово-діб проходить поріг,
    // а якщо зважити лише 2 доби із 10 у одного з двох, покриття 10%
    const raw = {
      ...data(recipes, [rabbit({ id: "r1" }), rabbit({ id: "r2" })]),
      weighings: [
        breedingWeighing("r1", "2026-11-09", 4000),
        breedingWeighing("r1", "2026-11-11", 4100),
      ],
    };
    const c = first(raw);
    expect(c?.coveragePct).toBeCloseTo(10, 5);
    expect(c?.fcr).toBeNull();
  });
});