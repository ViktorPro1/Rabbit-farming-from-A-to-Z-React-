// Додано: вимкнення спливаючих повідомлень про спільноти (кнопка в кабінеті).
// Якщо користувач вимкнув, повідомлень більше немає, доки сам не ввімкне.
const KEY = "apromo-off";

// try/catch: у деяких режимах браузера localStorage недоступний
export function isPromoOff(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setPromoOff(off: boolean): void {
  try {
    if (off) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // не вдалося зберегти в браузері: вибір усе одно є в акаунті
  }
}
