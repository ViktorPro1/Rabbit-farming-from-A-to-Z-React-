import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import FeedCyclesView from "./FeedCyclesView";
import type { FeedRawData, RecipeRaw } from "../../feedCalc";

function recipe(
  date: string,
  kg: number,
  mode: RecipeRaw["mode"] = "breeding",
): RecipeRaw {
  return { created_at: `${date}T12:00:00`, mode, total_kg: kg };
}

// П'ять замісів племінного: останній триває, чотири завершені
const raw: FeedRawData = {
  recipes: [
    recipe("2026-08-01", 24),
    recipe("2026-08-21", 24),
    recipe("2026-09-10", 24),
    recipe("2026-09-30", 24),
    recipe("2026-10-20", 24),
    recipe("2026-12-01", 24, "fattening"),
  ],
  rabbits: [
    {
      created_at: "2026-01-01T10:00:00",
      is_active: true,
      archive_date: null,
    },
  ],
  fattening: [],
  weighings: [],
  litters: [],
};

describe("FeedCyclesView", () => {
  it("показує свіжі заміси одразу, а старіші ховає в акордеон", () => {
    render(<FeedCyclesView raw={raw} />);

    const toggle = screen.getByRole("button", {
      name: /Попередні заміси \(3\)/,
    });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    // Старіший заміс (01.08.2026) поки схований
    expect(screen.queryByText(/01\.08\.2026/)).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/01\.08\.2026/)).toBeTruthy();
  });

  it("перемикається на відгодівлю й показує порожній стан без замісів", () => {
    render(
      <FeedCyclesView raw={{ ...raw, recipes: [recipe("2026-08-01", 24)] }} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Відгодівля" }));
    expect(
      screen.getByText("Ще немає записів про заміси для відгодівлі."),
    ).toBeTruthy();
  });

  it("примітка внизу схована в акордеоні й відкривається за кліком", () => {
    render(<FeedCyclesView raw={raw} />);
    const toggle = screen.getByRole("button", { name: /Як це рахується/ });
    expect(screen.queryByText(/Заміс вважається використаним/)).toBeNull();

    fireEvent.click(toggle);
    expect(screen.getByText(/Заміс вважається використаним/)).toBeTruthy();
  });
});
