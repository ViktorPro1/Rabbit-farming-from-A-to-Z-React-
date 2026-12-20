import { describe, it, expect } from "vitest";
import {
  nextRepeatDate,
  resumeRepeatDate,
  repeatOccurrences,
  repeatLabel,
  timesLabel,
} from "./treatmentRepeat";

describe("nextRepeatDate", () => {
  it("дав у запланований день: наступний через інтервал", () => {
    expect(nextRepeatDate("2026-12-20", "2026-12-20", 7, null)).toBe("2026-12-27");
  });

  it("дав на день пізніше: день тижня не зсувається", () => {
    expect(nextRepeatDate("2026-12-20", "2026-12-21", 7, null)).toBe("2026-12-27");
  });

  it("дав із запізненням більше інтервалу: рахуємо від дня, коли дав", () => {
    expect(nextRepeatDate("2026-12-01", "2026-12-20", 7, null)).toBe("2026-12-27");
  });

  it("перехід через кінець року і місяця", () => {
    expect(nextRepeatDate("2026-12-28", "2026-12-28", 7, null)).toBe("2027-01-04");
  });

  it("після дати 'повторювати до' повтор завершується", () => {
    expect(nextRepeatDate("2026-12-20", "2026-12-20", 7, "2026-12-25")).toBeNull();
  });

  it("'повторювати до' включно: остання дата ще допустима", () => {
    expect(nextRepeatDate("2026-12-20", "2026-12-20", 7, "2026-12-27")).toBe(
      "2026-12-27",
    );
  });

  it("некоректний інтервал: null", () => {
    expect(nextRepeatDate("2026-12-20", "2026-12-20", 0, null)).toBeNull();
    expect(nextRepeatDate("2026-12-20", "2026-12-20", NaN, null)).toBeNull();
  });

  it("приймає повний timestamp з бази", () => {
    expect(
      nextRepeatDate("2026-12-20T00:00:00+00:00", "2026-12-20", 7, null),
    ).toBe("2026-12-27");
  });
});

describe("resumeRepeatDate", () => {
  it("від останнього прийому, якщо результат ще в майбутньому", () => {
    expect(resumeRepeatDate("2026-12-18", 7, "2026-12-20", null)).toBe("2026-12-25");
  });

  it("не створює дату в минулому: не раніше сьогодні", () => {
    expect(resumeRepeatDate("2026-10-01", 7, "2026-12-20", null)).toBe("2026-12-20");
  });

  it("після 'повторювати до': null", () => {
    expect(resumeRepeatDate("2026-12-18", 7, "2026-12-20", "2026-12-22")).toBeNull();
  });
});

describe("repeatOccurrences", () => {
  it("дати після першої, не далі межі діапазону", () => {
    expect(repeatOccurrences("2026-12-20", 7, null, "2027-01-20")).toEqual([
      "2026-12-27",
      "2027-01-03",
      "2027-01-10",
      "2027-01-17",
    ]);
  });

  it("зупиняється на даті 'повторювати до'", () => {
    expect(repeatOccurrences("2026-12-20", 7, "2027-01-03", "2027-03-01")).toEqual([
      "2026-12-27",
      "2027-01-03",
    ]);
  });

  it("захист від нескінченного циклу: не більше max дат", () => {
    expect(repeatOccurrences("2026-01-01", 1, null, "2030-01-01", 5)).toHaveLength(5);
  });

  it("некоректний інтервал: порожній список", () => {
    expect(repeatOccurrences("2026-12-20", 0, null, "2027-01-20")).toEqual([]);
  });
});

describe("підписи", () => {
  it("repeatLabel", () => {
    expect(repeatLabel(7)).toBe("щотижня");
    expect(repeatLabel(10)).toBe("кожні 10 дн.");
    expect(repeatLabel(null)).toBe("");
  });

  it("timesLabel: відмінювання", () => {
    expect(timesLabel(1)).toBe("1 раз");
    expect(timesLabel(2)).toBe("2 рази");
    expect(timesLabel(5)).toBe("5 разів");
    expect(timesLabel(11)).toBe("11 разів");
    expect(timesLabel(12)).toBe("12 разів");
    expect(timesLabel(21)).toBe("21 раз");
    expect(timesLabel(22)).toBe("22 рази");
  });
});
