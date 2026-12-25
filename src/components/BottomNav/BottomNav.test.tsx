import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Session } from "@supabase/supabase-js";
import BottomNav from "./BottomNav";

// Додано: хук чату підміняємо, щоб керувати крапкою
const mocks = vi.hoisted(() => ({ chat: 0 }));
vi.mock("../../hooks/useChatUnread", () => ({
  useChatUnread: () => mocks.chat,
}));

const renderNav = (session: Session | null) =>
  render(
    <MemoryRouter>
      <BottomNav session={session} />
    </MemoryRouter>,
  );

const href = (name: string) =>
  screen.getByRole("link", { name }).getAttribute("href");

describe("BottomNav", () => {
  beforeEach(() => {
    mocks.chat = 0;
    localStorage.setItem("changelog_last_seen_id", "999999");
  });

  it("крапка на «Меню» є при нових повідомленнях чату, інакше її немає", () => {
    renderNav({} as Session);
    expect(screen.queryByRole("img", { name: "Є новини" })).toBeNull();
    mocks.chat = 2;
    renderNav({} as Session);
    expect(screen.getByRole("img", { name: "Є новини" })).toBeTruthy();
  });

  it("крапка на «Меню» є, поки не переглянуто оновлення", () => {
    localStorage.setItem("changelog_last_seen_id", "0");
    renderNav(null);
    expect(screen.getByRole("img", { name: "Є новини" })).toBeTruthy();
  });

  it("кнопка «Меню» відкриває мобільне меню подією", () => {
    renderNav(null);
    let fired = false;
    window.addEventListener("toggle-mobile-menu", () => (fired = true), {
      once: true,
    });
    fireEvent.click(screen.getByRole("button", { name: "Меню" }));
    expect(fired).toBe(true);
  });

  it("веде гостя на реєстрацію", () => {
    renderNav(null);
    expect(href("Облік")).toBe("/auth?mode=register");
  });

  // Додано: другий пункт різний для гостя і залогіненого
  it("гостю показує «Підписка»", () => {
    renderNav(null);
    expect(href("Підписка")).toBe("/subscription");
    expect(screen.queryByRole("link", { name: "Календар" })).toBeNull();
  });

  it("залогіненому показує «Календар»", () => {
    renderNav({} as Session);
    expect(href("Календар")).toBe("/my-calendar");
    expect(screen.queryByRole("link", { name: "Підписка" })).toBeNull();
  });

  it("веде залогіненого в реєстр", () => {
    renderNav({} as Session);
    expect(href("Облік")).toBe("/registry");
  });
});
