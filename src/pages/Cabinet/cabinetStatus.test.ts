import { describe, expect, it } from "vitest";
import {
  formatDays,
  getHerdStatus,
  getSubscriptionStatus,
  totalHerd,
} from "./cabinetStatus";

const NOW = new Date("2026-12-20T12:00:00Z");

describe("getSubscriptionStatus", () => {
  it("безстроково, якщо access_until = null", () => {
    const s = getSubscriptionStatus("vip", null, NOW);
    expect(s).toEqual({
      level: "unlimited",
      daysLeft: null,
      endDate: null,
      isTrial: false,
    });
  });

  it("порожній рядок теж безстроково", () => {
    expect(getSubscriptionStatus("paid", "", NOW).level).toBe("unlimited");
  });

  it("більше 7 днів — ok", () => {
    const s = getSubscriptionStatus("paid", "2027-01-20T12:00:00Z", NOW);
    expect(s.level).toBe("ok");
    expect(s.daysLeft).toBe(31);
  });

  it("рівно 7 днів — warning", () => {
    const s = getSubscriptionStatus("paid", "2026-12-27T12:00:00Z", NOW);
    expect(s.daysLeft).toBe(7);
    expect(s.level).toBe("warning");
  });

  it("3 дні — warning, 2 дні — critical", () => {
    expect(
      getSubscriptionStatus("paid", "2026-12-23T12:00:00Z", NOW).level,
    ).toBe("warning");
    expect(
      getSubscriptionStatus("paid", "2026-12-22T12:00:00Z", NOW).level,
    ).toBe("critical");
  });

  it("залишок менше доби округлюється вгору до 1 дня", () => {
    const s = getSubscriptionStatus("trial", "2026-12-20T18:00:00Z", NOW);
    expect(s.daysLeft).toBe(1);
    expect(s.level).toBe("critical");
  });

  it("строк вийшов — expired, 0 днів", () => {
    const s = getSubscriptionStatus("paid", "2026-12-19T12:00:00Z", NOW);
    expect(s.level).toBe("expired");
    expect(s.daysLeft).toBe(0);
    expect(s.endDate).toBeInstanceOf(Date);
  });

  it("isTrial лише для пробного", () => {
    expect(getSubscriptionStatus("trial", null, NOW).isTrial).toBe(true);
    expect(getSubscriptionStatus("paid", null, NOW).isTrial).toBe(false);
    expect(getSubscriptionStatus("founder", null, NOW).isTrial).toBe(false);
  });

  it("нерозпізнана дата — unknown, без вигаданих днів", () => {
    const s = getSubscriptionStatus("paid", "не-дата", NOW);
    expect(s.level).toBe("unknown");
    expect(s.daysLeft).toBeNull();
  });
});

describe("formatDays", () => {
  it.each([
    [1, "1 день"],
    [2, "2 дні"],
    [4, "4 дні"],
    [5, "5 днів"],
    [11, "11 днів"],
    [12, "12 днів"],
    [14, "14 днів"],
    [21, "21 день"],
    [22, "22 дні"],
    [25, "25 днів"],
    [101, "101 день"],
    [111, "111 днів"],
    [0, "0 днів"],
  ])("%i -> %s", (n, expected) => {
    expect(formatDays(n)).toBe(expected);
  });
});

describe("totalHerd", () => {
  it("додає всі чотири складові", () => {
    expect(
      totalHerd({ registry: 40, fattening: 30, quarantine: 3, paddocks: 2 }),
    ).toBe(75);
  });

  it("ігнорує від'ємні, дробові та нечислові значення", () => {
    expect(
      totalHerd({ registry: -5, fattening: 10.9, quarantine: NaN, paddocks: 1 }),
    ).toBe(11);
  });
});

describe("getHerdStatus", () => {
  it("89 голів — ok", () => {
    const h = getHerdStatus(89, "base");
    expect(h.level).toBe("ok");
    expect(h.remaining).toBe(11);
    expect(h.percent).toBe(89);
    expect(h.tariffHint).toBeNull();
  });

  it("90 голів — наближаєтесь", () => {
    expect(getHerdStatus(90, "base").level).toBe("approaching");
  });

  it("рівно 100 — ще в межах тарифу (approaching), не over", () => {
    const h = getHerdStatus(100, "base");
    expect(h.level).toBe("approaching");
    expect(h.remaining).toBe(0);
    expect(h.tariffHint).toBeNull();
  });

  it("101 на базовому — over і підказка перейти на більший тариф", () => {
    const h = getHerdStatus(101, "base");
    expect(h.level).toBe("over");
    expect(h.remaining).toBe(0);
    expect(h.percent).toBe(100);
    expect(h.tariffHint).toBe("switch_to_large");
  });

  it("менше 100 на більшому тарифі — підказка, що вистачило б базового", () => {
    expect(getHerdStatus(60, "large").tariffHint).toBe("could_be_base");
  });

  it("понад 100 на більшому тарифі — без підказки", () => {
    expect(getHerdStatus(150, "large").tariffHint).toBeNull();
  });

  it("без тарифу (засновник, VIP) підказок немає", () => {
    expect(getHerdStatus(150, null).tariffHint).toBeNull();
    expect(getHerdStatus(10, null).tariffHint).toBeNull();
  });

  it("від'ємне або нечислове поголів'я рахується як 0", () => {
    expect(getHerdStatus(-3, "base").total).toBe(0);
    expect(getHerdStatus(NaN, "base").total).toBe(0);
  });
});
