import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import MyTreatments from "./MyTreatments";
import { supabase } from "../../lib/supabase";
import { todayKyiv, addDaysISO } from "../../utils/kyivDate";

vi.mock("../../lib/supabase", () => ({ supabase: { from: vi.fn() } }));

const session = { user: { id: "user-1" } } as Session;
const record = {
  id: "tr-1",
  cage_number: "8",
  drug_name: "Байкокс",
  drug_key: null,
  route: null,
  course_days: null,
  date: "2026-08-01",
  next_date: null,
  notes: null,
  // Додано: поля повторення (вимкнено)
  repeat_enabled: false,
  repeat_every_days: null,
  repeat_until: null,
};

type Result = { data?: unknown; error?: { message: string } | null };

function chain(result: Result) {
  const c: Record<string, unknown> = {};
  c.select = () => c;
  c.order = () => c;
  c.eq = () => c;
  c.then = (
    resolve: (v: unknown) => unknown,
    reject: (e: unknown) => unknown,
  ) =>
    Promise.resolve({ data: null, error: null, ...result }).then(
      resolve,
      reject,
    );
  return c;
}

// Змінено: мок враховує таблицю. treatment_doses (журнал "Дав") окремо від
// treatments. Було: один мок select/delete для будь-якої таблиці.
function setup(
  config: {
    list?: Result;
    del?: Result;
    doses?: Result;
    recordsData?: unknown;
  } = {},
) {
  const calls = {
    del: 0,
    doseInsert: [] as unknown[],
    update: [] as unknown[],
  };
  vi.mocked(supabase.from).mockImplementation(((table: string) => {
    if (table === "treatment_doses") {
      return {
        select: () => chain(config.doses ?? { data: [] }),
        insert: (v: unknown) => {
          calls.doseInsert.push(v);
          return chain({ error: null });
        },
        delete: () => chain({ error: null }),
      };
    }
    return {
      select: () =>
        chain(config.list ?? { data: config.recordsData ?? [record] }),
      delete: () => {
        calls.del++;
        return chain(config.del ?? { error: null });
      },
      update: (v: unknown) => {
        calls.update.push(v);
        return chain({ error: null });
      },
    };
  }) as never);
  return calls;
}

function renderPage() {
  return render(
    <MemoryRouter>
      <MyTreatments session={session} />
    </MemoryRouter>,
  );
}

describe("MyTreatments: помилки Supabase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  it("помилка завантаження показує повідомлення, а не 'записів немає'", async () => {
    setup({ list: { data: null, error: { message: "boom" } } });
    renderPage();
    expect(
      await screen.findByText(/Не вдалося завантажити записи лікування/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Записів лікування ще немає"),
    ).not.toBeInTheDocument();
  });

  it("без помилок показує запис і жодних повідомлень про збій", async () => {
    setup();
    renderPage();
    expect(await screen.findByText("Байкокс")).toBeInTheDocument();
    expect(screen.queryByText(/Не вдалося/)).not.toBeInTheDocument();
  });

  it("видалення: помилка показується, запис лишається", async () => {
    setup({ del: { error: { message: "denied" } } });
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Видалити" }));
    expect(
      await screen.findByText("Не вдалося видалити запис. Спробуйте ще раз"),
    ).toBeInTheDocument();
    expect(screen.getByText("Байкокс")).toBeInTheDocument();
  });

  it("видалення без помилок звертається до бази без повідомлень", async () => {
    const calls = setup();
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Видалити" }));
    await waitFor(() => expect(calls.del).toBe(1));
    expect(screen.queryByText(/Не вдалося/)).not.toBeInTheDocument();
  });
});

describe("MyTreatments: повторення і відмітка 'Дав' (лише йод)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  const today = todayKyiv();
  const iodine = {
    ...record,
    id: "tr-iod",
    drug_name: "Йод 5%",
    drug_key: null,
    next_date: today,
    course_days: 7,
  };

  it("йод з увімкненим повтором: 'Дав' пише прийом у журнал і ставить наступну дату через інтервал", async () => {
    const calls = setup({
      recordsData: [{ ...iodine, repeat_enabled: true, repeat_every_days: 7 }],
    });
    renderPage();
    const buttons = await screen.findAllByRole("button", { name: "Дав" });
    fireEvent.click(buttons[0]);
    await waitFor(() => expect(calls.update).toHaveLength(1));
    expect(calls.doseInsert[0]).toMatchObject({
      treatment_id: "tr-iod",
      given_date: today,
      planned_date: today,
    });
    expect(calls.update[0]).toEqual({ next_date: addDaysISO(today, 7) });
  });

  it("йод без повтору (за замовчуванням): 'Дав' закриває запис, наступна дата очищається", async () => {
    const calls = setup({ recordsData: [iodine] });
    renderPage();
    const buttons = await screen.findAllByRole("button", { name: "Дав" });
    fireEvent.click(buttons[0]);
    await waitFor(() => expect(calls.update).toHaveLength(1));
    expect(calls.update[0]).toEqual({ next_date: null });
  });

  it("інший препарат (не йод): кнопки 'Дав' і повзунка повтору немає", async () => {
    setup({
      recordsData: [{ ...record, next_date: today, course_days: 7 }],
    });
    renderPage();
    // Запис на сьогодні показується і в блоку "Сьогодні", і в списку
    await screen.findAllByText("Байкокс");
    expect(
      screen.queryByRole("button", { name: "Дав" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });

  it("йод: у новій формі повзунок повтору є і вимкнений за замовчуванням", async () => {
    setup();
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: "+ Додати запис" }),
    );
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Препарат *"), {
      target: { value: "iodine" },
    });
    expect(
      screen.getByRole("switch", { name: /Повторювати автоматично/ }),
    ).not.toBeChecked();
  });

  it("йод вже відмічено сьогодні: кнопки 'Дав' немає", async () => {
    setup({
      recordsData: [{ ...iodine, next_date: addDaysISO(today, 7) }],
      doses: {
        data: [
          {
            id: "d1",
            treatment_id: "tr-iod",
            given_date: today,
            planned_date: today,
          },
        ],
      },
    });
    renderPage();
    expect(await screen.findByText("Сьогодні дано")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Дав" }),
    ).not.toBeInTheDocument();
  });
});
