import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render as rtlRender,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

const { upsertMock, maybeSingleMock } = vi.hoisted(() => ({
  upsertMock: vi.fn(),
  maybeSingleMock: vi.fn(),
}));

vi.mock("../../../lib/supabase", () => ({
  supabase: {
    from: () => ({
      upsert: upsertMock,
      select: () => ({ eq: () => ({ maybeSingle: maybeSingleMock }) }),
    }),
  },
}));
vi.mock("../../../lib/logError", () => ({ logError: vi.fn() }));

import { GreetingTickerSection } from "./GreetingTickerSection";
import { setGreetingTicker } from "../../../hooks/useGreetingTicker";

// Змінено: блок тепер акордеон (за замовчуванням згорнутий) — розгортаємо після рендеру
const render = (ui: React.ReactElement) => {
  const result = rtlRender(ui);
  fireEvent.click(screen.getByRole("button", { name: /Рядок привітань/ }));
  return result;
};

const textarea = () =>
  screen.getByLabelText(/Текст привітання/) as HTMLTextAreaElement;

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  setGreetingTicker({ enabled: false, text: "" });
  maybeSingleMock.mockResolvedValue({ data: null, error: null });
  upsertMock.mockResolvedValue({ error: null });
});

describe("GreetingTickerSection", () => {
  it("зберігає текст у site_settings", async () => {
    render(<GreetingTickerSection />);
    fireEvent.change(textarea(), { target: { value: "  З Новим роком!  " } });
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    await waitFor(() => expect(upsertMock).toHaveBeenCalledTimes(1));
    expect(upsertMock.mock.calls[0][0]).toMatchObject({
      key: "greeting_ticker",
      value: { enabled: false, text: "З Новим роком!" },
    });
    expect(await screen.findByText("Текст збережено.")).toBeTruthy();
  });

  it("не вмикає рядок, поки немає збереженого тексту", () => {
    render(<GreetingTickerSection />);
    fireEvent.click(screen.getByRole("button", { name: "Увімкнути рядок" }));
    expect(upsertMock).not.toHaveBeenCalled();
    expect(screen.getByText(/Спочатку введіть текст/)).toBeTruthy();
  });

  it("вмикає і вимикає рядок збереженим текстом", async () => {
    setGreetingTicker({ enabled: false, text: "З Різдвом!" });
    render(<GreetingTickerSection />);
    fireEvent.click(screen.getByRole("button", { name: "Увімкнути рядок" }));
    await waitFor(() =>
      expect(upsertMock.mock.calls[0][0].value).toEqual({
        enabled: true,
        text: "З Різдвом!",
      }),
    );
    fireEvent.click(
      await screen.findByRole("button", { name: "Вимкнути рядок" }),
    );
    await waitFor(() =>
      expect(upsertMock.mock.calls[1][0].value).toEqual({
        enabled: false,
        text: "З Різдвом!",
      }),
    );
  });

  it("показує помилку, якщо збереження не вдалося", async () => {
    upsertMock.mockResolvedValue({ error: { message: "fail" } });
    render(<GreetingTickerSection />);
    fireEvent.change(textarea(), { target: { value: "Привіт" } });
    fireEvent.click(screen.getByRole("button", { name: "Зберегти" }));
    expect(await screen.findByText(/Не вдалося зберегти/)).toBeTruthy();
  });
});
