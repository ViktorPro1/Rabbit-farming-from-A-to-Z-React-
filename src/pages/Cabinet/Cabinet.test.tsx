import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import Cabinet from "./Cabinet";
import { useCabinetStatus, type CabinetData } from "./useCabinetStatus";
import {
  getHerdStatus,
  getSubscriptionStatus,
  totalHerd,
  type HerdParts,
} from "./cabinetStatus";
import type { PlanType, TariffType } from "../Admin/types";

vi.mock("./useCabinetStatus", () => ({ useCabinetStatus: vi.fn() }));
vi.mock("../../hooks/useAvatarUrl", () => ({ useAvatarUrl: () => null }));
vi.mock("../../lib/supabase", () => ({
  supabase: { auth: { updateUser: vi.fn() } },
}));
vi.mock("../../lib/logError", () => ({ logError: vi.fn() }));
vi.mock("../../utils/photoStorage", () => ({
  uploadAvatar: vi.fn(),
  removeAvatar: vi.fn(),
}));
vi.mock("../../utils/pushNotifications", () => ({
  getPushSubscriptionStatus: vi.fn(() => Promise.resolve(false)),
  subscribeToPush: vi.fn(),
  unsubscribeFromPush: vi.fn(),
}));

const session = {
  user: {
    id: "u1",
    email: "farmer@example.com",
    user_metadata: { display_name: "Вухані Петровича" },
  },
} as unknown as Session;

const DAY = 86_400_000;

function makeData(opts: {
  plan: PlanType;
  tariff?: TariffType;
  daysFromNow: number | null;
  parts?: HerdParts;
  herdError?: boolean;
}): CabinetData {
  const accessUntil =
    opts.daysFromNow === null
      ? null
      : new Date(Date.now() + opts.daysFromNow * DAY).toISOString();
  const tariff: TariffType = opts.tariff ?? "base";
  const effective: TariffType | null =
    opts.plan === "founder" || opts.plan === "vip" ? null : tariff;
  const subscription = getSubscriptionStatus(opts.plan, accessUntil);
  const parts: HerdParts | null =
    opts.herdError || subscription.level === "expired"
      ? null
      : (opts.parts ?? {
          registry: 10,
          fattening: 5,
          quarantine: 1,
          paddocks: 0,
        });
  return {
    profile: {
      plan_type: opts.plan,
      access_until: accessUntil,
      tariff,
      created_at: "2026-01-15T00:00:00Z",
    },
    subscription,
    herdParts: parts,
    herd: parts ? getHerdStatus(totalHerd(parts), effective) : null,
    herdError: !!opts.herdError,
    tariff: effective,
  };
}

function mockState(
  data: CabinetData | null,
  extra: Record<string, unknown> = {},
) {
  vi.mocked(useCabinetStatus).mockReturnValue({
    loading: false,
    error: false,
    data,
    reload: vi.fn(),
    ...extra,
  });
}

function renderPage() {
  return render(
    <MemoryRouter>
      <Cabinet session={session} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Cabinet", () => {
  it("показує ім'я, пошту і тип доступу в банері", () => {
    mockState(makeData({ plan: "paid", daysFromNow: 40 }));
    renderPage();
    expect(
      screen.getByRole("heading", { level: 1, name: "Вухані Петровича" }),
    ).toBeInTheDocument();
    expect(screen.getByText("farmer@example.com")).toBeInTheDocument();
  });

  it("платний: лічильник днів, поголів'я і швидкі переходи", () => {
    mockState(makeData({ plan: "paid", daysFromNow: 40 }));
    renderPage();
    expect(screen.getByTestId("cabinet-days-left")).toHaveTextContent(
      "40 днів",
    );
    expect(screen.getByTestId("cabinet-herd-total")).toHaveTextContent("16");
    expect(screen.getByText("Базовий тариф")).toBeInTheDocument();
    expect(screen.getByText("Швидкі переходи")).toBeInTheDocument();
  });

  it("пробний період: окреме пояснення і посилання на підписку", () => {
    mockState(makeData({ plan: "trial", daysFromNow: 5 }));
    renderPage();
    expect(
      screen.getByText("До завершення пробного періоду"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("cabinet-days-left")).toHaveTextContent("5 днів");
    expect(
      screen.getByRole("link", { name: "Що входить у підписку" }),
    ).toHaveAttribute("href", "/subscription");
  });

  it("базовий тариф і понад 100 голів — підказка про більший тариф", () => {
    mockState(
      makeData({
        plan: "paid",
        daysFromNow: 40,
        parts: { registry: 80, fattening: 30, quarantine: 0, paddocks: 0 },
      }),
    );
    renderPage();
    expect(screen.getByTestId("cabinet-herd-total")).toHaveTextContent("110");
    expect(
      screen.getByText(/Поголів'я перевищило 100 голів/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Докладніше про тарифи" }),
    ).toBeInTheDocument();
  });

  it("більший тариф: назва тарифу, без підказки про зміну", () => {
    mockState(
      makeData({
        plan: "paid",
        tariff: "large",
        daysFromNow: 40,
        parts: { registry: 150, fattening: 0, quarantine: 0, paddocks: 0 },
      }),
    );
    renderPage();
    expect(
      screen.getByText("Тариф для більшого поголів'я"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/перевищило 100 голів/)).toBeNull();
  });

  it("VIP: безстроково, без тарифу і без ліміту", () => {
    mockState(makeData({ plan: "vip", daysFromNow: null }));
    renderPage();
    expect(screen.getByText("Без обмеження за часом")).toBeInTheDocument();
    expect(
      screen.getByText("Для вашого типу доступу тариф не застосовується"),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^з 100$/)).toBeNull();
  });

  it("прострочений: підписка і контакти є, поголів'я та переходи приховані", () => {
    mockState(makeData({ plan: "paid", daysFromNow: -3 }));
    renderPage();
    expect(screen.getByText("Термін доступу закінчився")).toBeInTheDocument();
    expect(
      screen.getByText(/Доступ до кабінету призупинено/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/кабінет працює у повному обсязі/)).toBeNull();
    expect(
      screen.getByRole("link", { name: /Написати на пошту/ }),
    ).toHaveAttribute("href", expect.stringContaining("mailto:"));
    expect(screen.queryByTestId("cabinet-herd-total")).toBeNull();
    expect(screen.queryByText("Швидкі переходи")).toBeNull();
    // профіль і сповіщення лишаються доступними
    expect(screen.getByText("Фото та назва")).toBeInTheDocument();
    expect(screen.getByText("Push-сповіщення")).toBeInTheDocument();
  });

  it("збій підрахунку голів: повідомлення і кнопка повтору, підписка видна", () => {
    const reload = vi.fn();
    mockState(makeData({ plan: "paid", daysFromNow: 40, herdError: true }), {
      reload,
    });
    renderPage();
    expect(screen.getByTestId("cabinet-days-left")).toBeInTheDocument();
    expect(
      screen.getByText(/Не вдалося порахувати поголів'я/),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Спробувати ще раз" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("помилка завантаження: повтор, а профіль і сповіщення лишаються", () => {
    const reload = vi.fn();
    mockState(null, { error: true, reload });
    renderPage();
    expect(
      screen.getByText("Не вдалося завантажити дані підписки"),
    ).toBeInTheDocument();
    expect(screen.getByText("Фото та назва")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Спробувати ще раз" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("завантаження: показує скелет, без блоків підписки", () => {
    mockState(null, { loading: true });
    renderPage();
    expect(screen.getByLabelText("Завантаження кабінету")).toBeInTheDocument();
    expect(screen.queryByTestId("cabinet-days-left")).toBeNull();
  });
});
