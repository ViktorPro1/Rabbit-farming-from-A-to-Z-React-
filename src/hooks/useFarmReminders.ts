// Додано: червона крапка на «Облік» у нижній панелі, коли є нагадування на сьогодні
// або завтра (ті самі події, що на сторінці «Мій календар»). Нових таблиць немає.
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { loadCalendarEvents } from "../services/calendarService";
import { addDaysISO, todayKyiv } from "../utils/kyivDate";
import { logError } from "../lib/logError";

const SEEN_KEY = "farm-reminders-seen";
// Календар важкий (багато запитів), тому перепитуємо рідко
const POLL_MS = 10 * 60_000;

function readSeen(): string {
  try {
    return localStorage.getItem(SEEN_KEY) ?? "";
  } catch {
    return "";
  }
}

// true, якщо є нагадування, яких користувач ще не бачив. Гасне, коли він відкриє
// «Мій календар» (isCalendarOpen), і з'являється знову, лише коли набір подій зміниться.
export function useFarmReminders(
  session: Session | null,
  isCalendarOpen: boolean,
): boolean {
  const [signature, setSignature] = useState("");

  useEffect(() => {
    if (!session) return;
    let cancelled = false;

    async function refresh() {
      try {
        const today = todayKyiv();
        const events = await loadCalendarEvents(
          session!.user.id,
          today,
          addDaysISO(today, 1),
        );
        if (cancelled) return;
        // Дата в підписі: завтрашнє нагадування, що стало сьогоднішнім, тихо не лишається «баченим»
        setSignature(
          events.length
            ? today +
                "|" +
                events
                  .map((e) => `${e.id}:${e.date}`)
                  .sort()
                  .join(",")
            : "",
        );
      } catch (err) {
        logError("useFarmReminders.refresh", err);
      }
    }

    const tick = () => {
      if (!document.hidden) void refresh();
    };
    void refresh();
    const timer = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [session]);

  // Відкрив календар: запам'ятовуємо поточний набір як побачений
  useEffect(() => {
    if (!isCalendarOpen || !signature) return;
    try {
      localStorage.setItem(SEEN_KEY, signature);
    } catch {
      /* без сховища крапка просто повернеться при наступному запуску */
    }
  }, [isCalendarOpen, signature]);

  // seen читається при кожному рендері: після переходу з календаря pathname змінюється,
  // панель перемальовується і бачить уже збережене значення
  return (
    !!session && !isCalendarOpen && signature !== "" && signature !== readSeen()
  );
}
