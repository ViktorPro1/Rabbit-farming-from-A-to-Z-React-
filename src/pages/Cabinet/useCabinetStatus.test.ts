import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { supabase } from "../../lib/supabase";
import {
  effectiveTariff,
  fetchCabinetData,
  fetchHerdParts,
  useCabinetStatus,
} from "./useCabinetStatus";

vi.mock("../../lib/supabase", () => ({
  supabase: { from: vi.fn() },
}));
vi.mock("../../lib/logError", () => ({ logError: vi.fn() }));

type Result = {
  data?: unknown;
  count?: number | null;
  error?: unknown;
};

// Ланцюжок supabase-js: усі методи повертають той самий об'єкт, а await
// (then) і maybeSingle() віддають заздалегідь задану відповідь.
function builder(result: Result) {
  const b = {
    select: vi.fn(),
    eq: vi.fn(),
    or: vi.fn(),
    is: vi.fn(),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
    then: (resolve: (v: Result) => unknown, reject?: (e: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  b.select.mockReturnValue(b);
  b.eq.mockReturnValue(b);
  b.or.mockReturnValue(b);
  b.is.mockReturnValue(b);
  return b;
}

const NOW_PLUS_30 = new Date(Date.now() + 30 * 86_400_000).toISOString();
const NOW_MINUS_1 = new Date(Date.now() - 86_400_000).toISOString();

interface Tables {
  profiles?: Result;
  rabbits?: Result;
  fattening?: Result;
  quarantine?: Result;
  paddock_females?: Result;
}

function mockTables(t: Tables) {
  const builders: Record<string, ReturnType<typeof builder>> = {};
  vi.mocked(supabase.from).mockImplementation(((table: string) => {
    const result = (t as Record<string, Result>)[table] ?? {
      data: [],
      count: 0,
      error: null,
    };
    builders[table] = builder(result);
    return builders[table];
  }) as never);
  return builders;
}

const profileOf = (over: Record<string, unknown> = {}) => ({
  data: {
    plan_type: "paid",
    access_until: NOW_PLUS_30,
    tariff: "base",
    created_at: "2026-01-01T00:00:00Z",
    ...over,
  },
  error: null,
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("effectiveTariff", () => {
  it("для засновника і VIP тарифу немає", () => {
    expect(effectiveTariff("founder", "base")).toBeNull();
    expect(effectiveTariff("vip", "large")).toBeNull();
  });
  it("для пробного і платного — тариф із профілю", () => {
    expect(effectiveTariff("trial", "base")).toBe("base");
    expect(effectiveTariff("paid", "large")).toBe("large");
  });
});

describe("fetchHerdParts", () => {
  it("рахує за правилом адмінки: реєстр + відгодівля + карантин + вольєри", async () => {
    const b = mockTables({
      rabbits: { count: 40, error: null },
      fattening: {
        data: [
          { males: 5, females: 6, unknown: 1 },
          { males: 10, females: null, unknown: null },
        ],
        error: null,
      },
      quarantine: { count: 3, error: null },
      paddock_females: { count: 2, error: null },
    });
    const parts = await fetchHerdParts("u1");
    expect(parts).toEqual({
      registry: 40,
      fattening: 22,
      quarantine: 3,
      paddocks: 2,
    });
    // активні записи: is_active порожній або true
    expect(b.rabbits.or).toHaveBeenCalledWith(
      "is_active.is.null,is_active.eq.true",
    );
    // у карантині і вольєрах — лише без прив'язки до кролика реєстру
    expect(b.quarantine.is).toHaveBeenCalledWith("rabbit_id", null);
    expect(b.paddock_females.is).toHaveBeenCalledWith("rabbit_id", null);
  });

  it("помилка будь-якої таблиці — виняток", async () => {
    mockTables({ quarantine: { count: null, error: new Error("rls") } });
    await expect(fetchHerdParts("u1")).rejects.toThrow("rls");
  });
});

describe("fetchCabinetData", () => {
  it("платний: підписка і поголів'я", async () => {
    mockTables({
      profiles: profileOf(),
      rabbits: { count: 95, error: null },
    });
    const d = await fetchCabinetData("u1");
    expect(d.subscription.level).toBe("ok");
    expect(d.tariff).toBe("base");
    expect(d.herd?.total).toBe(95);
    expect(d.herd?.level).toBe("approaching");
    expect(d.herdError).toBe(false);
  });

  it("прострочений: голови не рахуємо, таблиць обліку не чіпаємо", async () => {
    const b = mockTables({
      profiles: profileOf({ access_until: NOW_MINUS_1 }),
    });
    const d = await fetchCabinetData("u1");
    expect(d.subscription.level).toBe("expired");
    expect(d.herd).toBeNull();
    expect(d.herdParts).toBeNull();
    expect(b.rabbits).toBeUndefined();
  });

  it("VIP: безстроково, без тарифу", async () => {
    mockTables({
      profiles: profileOf({ plan_type: "vip", access_until: null }),
    });
    const d = await fetchCabinetData("u1");
    expect(d.subscription.level).toBe("unlimited");
    expect(d.tariff).toBeNull();
    expect(d.herd?.tariffHint).toBeNull();
  });

  it("збій підрахунку голів не ховає підписку", async () => {
    mockTables({
      profiles: profileOf(),
      rabbits: { count: null, error: new Error("network") },
    });
    const d = await fetchCabinetData("u1");
    expect(d.herdError).toBe(true);
    expect(d.herd).toBeNull();
    expect(d.subscription.level).toBe("ok");
  });

  it("помилка профілю — виняток", async () => {
    mockTables({ profiles: { data: null, error: new Error("boom") } });
    await expect(fetchCabinetData("u1")).rejects.toThrow("boom");
  });

  it("профіль не знайдено — виняток", async () => {
    mockTables({ profiles: { data: null, error: null } });
    await expect(fetchCabinetData("u1")).rejects.toThrow();
  });
});

describe("useCabinetStatus", () => {
  it("спершу loading, потім дані", async () => {
    mockTables({ profiles: profileOf(), rabbits: { count: 5, error: null } });
    const { result } = renderHook(() => useCabinetStatus("u1"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(false);
    expect(result.current.data?.herd?.total).toBe(5);
  });

  it("помилка профілю — error", async () => {
    mockTables({ profiles: { data: null, error: new Error("x") } });
    const { result } = renderHook(() => useCabinetStatus("u1"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(true);
    expect(result.current.data).toBeNull();
  });
});
