import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render } from "@testing-library/react";
import * as CookieConsent from "vanilla-cookieconsent";
import CookieConsentBanner from "./CookieConsent";

vi.mock("vanilla-cookieconsent", () => ({
  run: vi.fn(),
}));

interface ConsentEvent {
  cookie: { categories: string[] };
}

function getRunConfig() {
  const calls = vi.mocked(CookieConsent.run).mock.calls;
  return calls[0][0] as {
    categories: Record<string, { enabled: boolean }>;
    onConsent?: (event: ConsentEvent) => void;
    onChange?: (event: ConsentEvent) => void;
  };
}

describe("CookieConsentBanner", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.getElementById("ga-script")?.remove();
    // Додано: прибираємо піксель між тестами
    document.getElementById("meta-pixel-script")?.remove();
    delete window.fbq;
  });

  afterEach(() => {
    document.getElementById("ga-script")?.remove();
    // Додано: прибираємо піксель між тестами
    document.getElementById("meta-pixel-script")?.remove();
    delete window.fbq;
  });

  it("викликає CookieConsent.run при монтуванні з правильними категоріями", () => {
    render(<CookieConsentBanner />);

    expect(CookieConsent.run).toHaveBeenCalledTimes(1);
    const config = getRunConfig();
    expect(config.categories.necessary.enabled).toBe(true);
    expect(config.categories.analytics.enabled).toBe(false);
  });

  it("завантажує Google Analytics, якщо onConsent містить категорію analytics", () => {
    render(<CookieConsentBanner />);
    const config = getRunConfig();

    config.onConsent?.({ cookie: { categories: ["analytics"] } });

    const script = document.getElementById("ga-script");
    expect(script).not.toBeNull();
    expect(script?.getAttribute("src")).toContain("G-RL8GL7SHMR");
  });

  it("не завантажує Google Analytics, якщо категорії analytics немає", () => {
    render(<CookieConsentBanner />);
    const config = getRunConfig();

    config.onConsent?.({ cookie: { categories: ["necessary"] } });

    expect(document.getElementById("ga-script")).toBeNull();
  });

  it("не додає скрипт повторно, якщо він вже завантажений", () => {
    render(<CookieConsentBanner />);
    const config = getRunConfig();

    config.onConsent?.({ cookie: { categories: ["analytics"] } });
    config.onChange?.({ cookie: { categories: ["analytics"] } });

    expect(document.querySelectorAll("#ga-script").length).toBe(1);
  });

  // Додано: тести Meta Pixel
  it("не завантажує Meta Pixel без згоди на маркетинг", () => {
    render(<CookieConsentBanner />);

    getRunConfig().onConsent?.({ cookie: { categories: ["analytics"] } });

    expect(document.getElementById("meta-pixel-script")).toBeNull();
    expect(window.fbq).toBeUndefined();
  });

  it("завантажує Meta Pixel один раз після згоди на маркетинг", () => {
    render(<CookieConsentBanner />);
    const config = getRunConfig();

    config.onConsent?.({ cookie: { categories: ["marketing"] } });
    config.onChange?.({ cookie: { categories: ["marketing"] } });

    expect(document.querySelectorAll("#meta-pixel-script").length).toBe(1);
  });

  it("відкликає згоду в Meta Pixel, коли маркетинг вимкнено", () => {
    render(<CookieConsentBanner />);
    const fbq = vi.fn();
    window.fbq = fbq;

    getRunConfig().onChange?.({ cookie: { categories: ["necessary"] } });

    expect(fbq).toHaveBeenCalledWith("consent", "revoke");
  });
});
