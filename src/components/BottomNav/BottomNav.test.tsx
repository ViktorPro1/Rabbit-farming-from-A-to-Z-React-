import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import type { Session } from "@supabase/supabase-js";
import BottomNav from "./BottomNav";

const renderNav = (session: Session | null) =>
  render(
    <MemoryRouter>
      <BottomNav session={session} />
    </MemoryRouter>,
  );

const href = (name: string) =>
  screen.getByRole("link", { name }).getAttribute("href");

describe("BottomNav", () => {
  it("веде гостя на опис обліку та вхід", () => {
    renderNav(null);
    expect(href("Облік")).toBe("/how-accounting-works");
    expect(href("Профіль")).toBe("/auth");
  });

  it("веде залогіненого в реєстр і кабінет", () => {
    renderNav({} as Session);
    expect(href("Облік")).toBe("/registry");
    expect(href("Профіль")).toBe("/cabinet");
  });
});
