import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import Header from "./Header";
import { supabase } from "../../lib/supabase";
import { logError } from "../../lib/logError";
import { getFullUrl } from "../../utils/photoStorage";

vi.mock("../../lib/supabase", () => ({
  supabase: { from: vi.fn(), auth: { signOut: vi.fn() } },
}));
vi.mock("../../lib/logError", () => ({ logError: vi.fn() }));
// Додано: сховище фото замоковане, мережі в тестах немає
vi.mock("../../utils/photoStorage", () => ({ getFullUrl: vi.fn() }));
vi.mock("../ThemeToggle/ThemeToggle", () => ({ default: () => null }));
vi.mock("../../features/font-size/FontSizeToggle", () => ({
  default: () => null,
}));
vi.mock("../../hooks/useChatUnread", () => ({ useChatUnread: () => 0 }));
// Видалено: мок push-утиліт — вони були потрібні лише спливаючому вікну
// налаштувань, якого в шапці більше немає. Було:
// vi.mock("../../utils/pushNotifications", () => ({
//   subscribeToPush: vi.fn(),
//   unsubscribeFromPush: vi.fn(),
//   getPushSubscriptionStatus: vi.fn().mockResolvedValue(false),
// }));

const session = {
  user: { id: "user-1", email: "viktor@example.com" },
} as Session;

type Result = { data?: unknown; error?: { message: string } | null };

function mockAdminQuery(result: Result) {
  const c: Record<string, unknown> = {};
  c.select = () => c;
  c.eq = () => c;
  c.maybeSingle = () => c;
  c.single = () => c;
  c.then = (
    resolve: (v: unknown) => unknown,
    reject: (e: unknown) => unknown,
  ) =>
    Promise.resolve({ data: null, error: null, ...result }).then(
      resolve,
      reject,
    );
  vi.mocked(supabase.from).mockReturnValue(c as never);
}

function renderHeader() {
  return render(
    <MemoryRouter>
      <Header session={session} />
    </MemoryRouter>,
  );
}

function openUserMenu() {
  fireEvent.click(screen.getByRole("button", { name: "Меню користувача" }));
  return document.querySelector(".header-user-dropdown-logout") as HTMLElement;
}

describe("Header: вихід", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAdminQuery({ data: null });
  });

  it("успішний вихід: одна спроба, без помилок, меню закривається", async () => {
    vi.mocked(supabase.auth.signOut).mockResolvedValue({
      error: null,
    } as never);
    renderHeader();
    fireEvent.click(openUserMenu());

    await waitFor(() =>
      expect(document.querySelector(".header-user-dropdown")).toBeNull(),
    );
    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1);
    expect(logError).not.toHaveBeenCalled();
  });

  it("помилка виходу (signOut повернув error): логується, виходимо локально", async () => {
    vi.mocked(supabase.auth.signOut)
      .mockResolvedValueOnce({ error: { message: "network" } } as never)
      .mockResolvedValueOnce({ error: null } as never);
    renderHeader();
    fireEvent.click(openUserMenu());

    await waitFor(() => expect(supabase.auth.signOut).toHaveBeenCalledTimes(2));
    expect(supabase.auth.signOut).toHaveBeenLastCalledWith({ scope: "local" });
    expect(logError).toHaveBeenCalledWith(
      "Header.handleLogout",
      expect.anything(),
    );
    await waitFor(() =>
      expect(document.querySelector(".header-user-dropdown")).toBeNull(),
    );
  });

  it("signOut кинув виняток: обробляється, меню закривається", async () => {
    vi.mocked(supabase.auth.signOut)
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce({ error: null } as never);
    renderHeader();
    fireEvent.click(openUserMenu());

    await waitFor(() =>
      expect(document.querySelector(".header-user-dropdown")).toBeNull(),
    );
    expect(supabase.auth.signOut).toHaveBeenLastCalledWith({ scope: "local" });
  });

  it("збій і локального виходу не залишає необроблених помилок", async () => {
    vi.mocked(supabase.auth.signOut).mockRejectedValue(new Error("boom"));
    renderHeader();
    fireEvent.click(openUserMenu());

    await waitFor(() =>
      expect(logError).toHaveBeenCalledWith(
        "Header.handleLogout.local",
        expect.anything(),
      ),
    );
    await waitFor(() =>
      expect(document.querySelector(".header-user-dropdown")).toBeNull(),
    );
  });
});

describe("Header: права адміністратора", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("адміністратор бачить пункт 'Адмін'", async () => {
    mockAdminQuery({ data: { user_id: "user-1" } });
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Меню користувача" }));
    expect(await screen.findAllByText("Адмін")).not.toHaveLength(0);
  });

  it("звичайний користувач не бачить 'Адмін' і не викликає помилку", async () => {
    mockAdminQuery({ data: null });
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Меню користувача" }));
    await waitFor(() => expect(supabase.from).toHaveBeenCalled());
    expect(screen.queryByText("Адмін")).not.toBeInTheDocument();
    expect(logError).not.toHaveBeenCalled();
  });

  it("технічна помилка перевірки логується через logError", async () => {
    mockAdminQuery({ data: null, error: { message: "boom" } });
    renderHeader();
    await waitFor(() =>
      expect(logError).toHaveBeenCalledWith(
        "Header.checkAdmin",
        expect.anything(),
      ),
    );
  });
});

// Додано: фото особистого кабінету в аватарі
describe("Header: фото кабінету в аватарі", () => {
  const AVATAR = "user-1/avatar-1.webp";
  const withAvatar = {
    user: {
      id: "user-1",
      email: "viktor@example.com",
      user_metadata: { avatar_path: AVATAR },
    },
  } as unknown as Session;

  function renderWith(s: Session) {
    return render(
      <MemoryRouter>
        <Header session={s} />
      </MemoryRouter>,
    );
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mockAdminQuery({ data: null });
  });

  it("без фото: літера з email, запит посилання не робиться", () => {
    renderHeader();

    expect(
      screen.getByRole("button", { name: "Меню користувача" }),
    ).toHaveTextContent("V");
    expect(document.querySelector(".header-avatar-img")).toBeNull();
    expect(getFullUrl).not.toHaveBeenCalled();
  });

  it("з фото: замість літери показується зображення", async () => {
    vi.mocked(getFullUrl).mockResolvedValue("https://example.test/avatar.webp");
    renderWith(withAvatar);

    await waitFor(() =>
      expect(document.querySelector(".header-avatar-img")).not.toBeNull(),
    );
    expect(
      document.querySelector(".header-avatar-img")?.getAttribute("src"),
    ).toBe("https://example.test/avatar.webp");
    expect(getFullUrl).toHaveBeenCalledWith(AVATAR);
    expect(
      screen.getByRole("button", { name: "Меню користувача" }),
    ).not.toHaveTextContent("V");
  });

  it("не вдалося отримати посилання: лишається літера", async () => {
    vi.mocked(getFullUrl).mockResolvedValue(null);
    renderWith(withAvatar);

    await waitFor(() => expect(getFullUrl).toHaveBeenCalled());
    expect(document.querySelector(".header-avatar-img")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Меню користувача" }),
    ).toHaveTextContent("V");
  });
});

// Додано: фото кабінету в мобільному меню (drawer)
describe("Header: фото кабінету в мобільному меню", () => {
  const AVATAR = "user-1/avatar-1.webp";
  const withAvatar = {
    user: {
      id: "user-1",
      email: "viktor@example.com",
      user_metadata: { avatar_path: AVATAR },
    },
  } as unknown as Session;

  function renderWith(s: Session | null) {
    return render(
      <MemoryRouter>
        <Header session={s} />
      </MemoryRouter>,
    );
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mockAdminQuery({ data: null });
  });

  it("без фото: у меню літера і email", () => {
    renderHeader();

    expect(document.querySelector(".drawer-user-avatar")).toHaveTextContent(
      "V",
    );
    expect(document.querySelector(".drawer-user-img")).toBeNull();
    expect(document.querySelector(".drawer-user-email")).toHaveTextContent(
      "viktor@example.com",
    );
  });

  it("з фото: у меню показується те саме зображення, запит посилання один", async () => {
    vi.mocked(getFullUrl).mockResolvedValue("https://example.test/avatar.webp");
    renderWith(withAvatar);

    await waitFor(() =>
      expect(document.querySelector(".drawer-user-img")).not.toBeNull(),
    );
    expect(
      document.querySelector(".drawer-user-img")?.getAttribute("src"),
    ).toBe("https://example.test/avatar.webp");
    expect(getFullUrl).toHaveBeenCalledTimes(1);
  });

  it("є відображуване ім'я: у меню воно замість email", () => {
    renderWith({
      user: {
        id: "user-1",
        email: "viktor@example.com",
        user_metadata: { display_name: "Вухані у Віктора" },
      },
    } as unknown as Session);

    const label = document.querySelector(".drawer-user-email");
    expect(label).toHaveTextContent("Вухані у Віктора");
    expect(label).not.toHaveTextContent("viktor@example.com");
  });

  it("гість: блоку користувача в меню немає", () => {
    renderWith(null);

    expect(document.querySelector(".drawer-user")).toBeNull();
  });
});

// Додано: налаштування кабінету відкриваються з аватарки
describe("Header: вікно кабінету", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAdminQuery({ data: null });
  });

  // Змінено: після рендеру чекаємо завершення асинхронної перевірки
  // адміна, щоб не було попереджень "not wrapped in act(...)".
  async function renderSettled() {
    const result = renderHeader();
    await act(async () => {});
    return result;
  }

  it("вікно налаштувань спочатку закрите", async () => {
    await renderSettled();
    expect(document.querySelector(".settings-dialog")).toBeNull();
  });

  // Змінено: пункт «Кабінет» тепер посилання на сторінку /cabinet, а не
  // кнопка, що відкривала спливаюче вікно. Було: «відкриває вікно і закриває
  // меню». Перевірки вікна (.settings-dialog) прибрано разом із самим вікном.
  it("пункт 'Кабінет' в меню аватара веде на /cabinet і закриває меню", async () => {
    await renderSettled();
    fireEvent.click(screen.getByRole("button", { name: "Меню користувача" }));
    const link = document.querySelector(
      '.header-user-dropdown a[href="/cabinet"]',
    ) as HTMLElement;
    expect(link).not.toBeNull();
    fireEvent.click(link);
    await act(async () => {});
    expect(document.querySelector(".header-user-dropdown")).toBeNull();
  });

  it("мобільне меню: пункт 'Кабінет' веде на /cabinet", async () => {
    await renderSettled();
    const link = document.querySelector(
      // Змінено: було .drawer-group-inner (акордеон), тепер ряд плиток .drawer-shortcuts
      '.drawer-shortcuts a[href="/cabinet"]',
    ) as HTMLElement;
    expect(link).not.toBeNull();
    fireEvent.click(link);
    await act(async () => {});
    // Перехід відбувся: посилання стало активним (поточна адреса /cabinet)
    expect(link).toHaveClass("active");
  });

  // Змінено: пошук тільки всередині контейнера цього рендеру
  // (було document.querySelector — чіпляв сторонні елементи документа).
  it("гість: пункту 'Кабінет' і вікна налаштувань немає", async () => {
    const { container } = render(
      <MemoryRouter>
        <Header session={null} />
      </MemoryRouter>,
    );
    await act(async () => {});
    expect(container.querySelector(".header-user-dropdown-item")).toBeNull();
    expect(container.querySelector('a[href="/cabinet"]')).toBeNull();
    expect(screen.queryByText("Кабінет")).toBeNull();
    // Додано: «Мої кролики» (меню і кнопка) — лише для залогінених
    expect(screen.queryByText("Мої кролики")).toBeNull();
  });
});
