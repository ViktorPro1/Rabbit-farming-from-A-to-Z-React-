import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SellModal from "./SellModal";
import type { Rabbit } from "../types";

const state = vi.hoisted(() => ({
  listings: [] as unknown[],
  plan: "paid",
  insert: vi.fn(),
}));

vi.mock("../../../lib/supabase", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: () => query,
        in: async () => ({ data: state.listings, error: null }),
        maybeSingle: async () => ({
          data: { plan_type: state.plan, access_until: null },
          error: null,
        }),
        insert: async (row: unknown) => state.insert(table, row),
      };
      return query;
    },
  },
}));

const rabbit: Rabbit = {
  id: "r1",
  name: "VV-F001",
  breed: "Каліфорнійська",
  gender: "female",
  birth_date: "",
  cage_number: "",
  notes: "",
  is_active: true,
  photo_path: null,
};

const setup = () =>
  render(
    <MemoryRouter>
      <SellModal rabbit={rabbit} onClose={() => {}} />
    </MemoryRouter>,
  );

describe("SellModal", () => {
  beforeEach(() => {
    state.listings = [];
    state.plan = "paid";
    state.insert.mockReset().mockReturnValue({ error: null });
  });

  it("пробному тарифу пропонує підписку замість форми", async () => {
    state.plan = "trial";
    setup();
    expect(await screen.findByText(/платною підпискою/)).toBeTruthy();
    expect(screen.queryByLabelText(/Ціна/)).toBeNull();
  });

  it("підписник виставляє кроля з даними з картки", async () => {
    setup();
    fireEvent.change(await screen.findByLabelText(/Ціна/), {
      target: { value: "500" },
    });
    fireEvent.change(screen.getByLabelText(/Область/), {
      target: { value: "Хмельницька" },
    });
    fireEvent.change(screen.getByLabelText(/Телефон/), {
      target: { value: "0000000000" },
    });
    fireEvent.submit(screen.getByLabelText(/Ціна/).closest("form")!);

    await waitFor(() => expect(state.insert).toHaveBeenCalled());
    expect(state.insert.mock.calls[0]).toEqual([
      "market_listings",
      expect.objectContaining({
        rabbit_id: "r1",
        price: 500,
        birth_date: null,
      }),
    ]);
  });

  it("приховане адміністратором оголошення не можна виставити знову", async () => {
    state.listings = [{ id: "l1", status: "hidden", expires_at: "2030-01-01" }];
    setup();
    expect(await screen.findByText(/приховане адміністратором/)).toBeTruthy();
  });
});
