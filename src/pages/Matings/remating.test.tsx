import { describe, it, expect, vi, afterEach } from "vitest";
import { render } from "@testing-library/react";
import MatingAttemptDates from "./components/MatingAttemptDates";
import { canMarkRemating, getPreviousMatingDates } from "./utils";

afterEach(() => vi.useRealTimers());

describe("повторні злучки", () => {
  it("показує всі злучки по порядку", () => {
    const { container } = render(
      <MatingAttemptDates
        date="2026-12-12"
        previousDates={["2026-11-28", "2026-12-05"]}
        previousDate="2026-12-05"
      />,
    );
    const rows = [...container.querySelectorAll(".litter-mating-break")].map(
      (el) => el.textContent,
    );
    expect(rows).toEqual([
      "📅 Злучка: 28.11.2026 не запліднилась",
      "🔁 Повторна злучка: 05.12.2026 не запліднилась",
      "🔁 Повторна злучка: 12.12.2026",
    ]);
  });

  it("враховує старе поле з однією датою", () => {
    expect(getPreviousMatingDates("2026-12-05", [], "2026-11-28")).toEqual([
      "2026-11-28",
    ]);
  });

  it("кнопка доступна лише в день контрольної та наступного дня", () => {
    vi.useFakeTimers();
    const at = (day: string) => {
      vi.setSystemTime(new Date(`${day}T10:00:00Z`));
      return canMarkRemating("2026-12-12");
    };
    expect(at("2026-12-05")).toBe(false);
    expect(at("2026-12-11")).toBe(false);
    expect(at("2026-12-12")).toBe(true);
    expect(at("2026-12-13")).toBe(true);
    expect(at("2026-12-14")).toBe(false);
  });
});
