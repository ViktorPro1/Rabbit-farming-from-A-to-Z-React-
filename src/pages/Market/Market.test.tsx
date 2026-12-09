import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Market from "./Market";

const rpc = vi.hoisted(() =>
  vi.fn(async () => ({ data: "0000000000", error: null })),
);

vi.mock("../../lib/supabase", () => {
  const query = {
    select: () => query,
    eq: () => query,
    gt: () => query,
    order: () => query,
    limit: async () => ({
      data: [
        {
          id: "l1",
          breed: "Каліфорнійська",
          gender: "female",
          birth_date: null,
          photo_path: null,
          price: 500,
          region: "Хмельницька",
          description: "",
        },
      ],
      error: null,
    }),
  };
  return { supabase: { from: () => query, rpc } };
});

describe("Market", () => {
  it("показує контакт лише після натискання кнопки", async () => {
    render(
      <MemoryRouter>
        <Market session={null} />
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Детальніше" }));
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Показати контакт" }));

    expect(await screen.findByText("0000000000")).toBeTruthy();
    expect(rpc).toHaveBeenCalledWith("get_listing_contact", {
      listing_id: "l1",
    });
    expect(screen.getByText("Хочете продавати своїх кроликів?")).toBeTruthy();
  });
});
