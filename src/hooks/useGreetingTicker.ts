// Бігучий рядок привітань (внизу Hero).
// Значення лежить у таблиці site_settings (ключ greeting_ticker):
// { enabled: boolean, text: string }. Текст і вмикання задаються в адмінці.
// Єдиний запит на всіх споживачів, останнє значення кешується в localStorage,
// щоб рядок не блимав під час завантаження.
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "../lib/supabase";
import { logError } from "../lib/logError";

export interface GreetingTickerState {
  enabled: boolean;
  text: string;
}

export const GREETING_SETTING_KEY = "greeting_ticker";
export const GREETING_MAX_LENGTH = 300;

const CACHE_KEY = "greeting-ticker-cache";
const EMPTY: GreetingTickerState = { enabled: false, text: "" };

/** Приводить довільне значення з бази до безпечного вигляду. */
export function parseGreetingValue(value: unknown): GreetingTickerState {
  if (typeof value !== "object" || value === null) return EMPTY;
  const raw = value as Record<string, unknown>;
  const text =
    typeof raw.text === "string"
      ? raw.text.trim().slice(0, GREETING_MAX_LENGTH)
      : "";
  return { enabled: raw.enabled === true && text !== "", text };
}

function readCache(): GreetingTickerState {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? parseGreetingValue(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

let current: GreetingTickerState =
  typeof window !== "undefined" ? readCache() : EMPTY;
let requested = false;
const listeners = new Set<() => void>();

/** Оновлює значення для всіх підписаних компонентів і кешує його. */
export function setGreetingTicker(next: GreetingTickerState) {
  if (next.enabled === current.enabled && next.text === current.text) return;
  current = next;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    // localStorage недоступний — просто не кешуємо
  }
  listeners.forEach((l) => l());
}

async function loadOnce() {
  if (requested) return;
  requested = true;
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", GREETING_SETTING_KEY)
      .maybeSingle();
    if (error) throw error;
    // Рядка немає — бігучий рядок вимкнений
    setGreetingTicker(parseGreetingValue(data?.value));
  } catch (error) {
    // Збій мережі не повинен ламати сайт: лишаємо кеш і дозволяємо повторити спробу
    requested = false;
    logError("useGreetingTicker.load", error);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGreetingTicker(): GreetingTickerState {
  useEffect(() => {
    void loadOnce();
  }, []);
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => EMPTY, // під час prerender рядка немає
  );
}
