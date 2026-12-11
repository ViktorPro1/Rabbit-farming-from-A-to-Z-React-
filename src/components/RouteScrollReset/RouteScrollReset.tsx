import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Додано: скидає прокрутку нагору при переході на іншу сторінку.
// Окремий компонент від ScrollToTop (той лише показує кнопку "↑").
// Має бути всередині BrowserRouter (використовує useLocation).
export default function RouteScrollReset() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Якщо в посиланні є якір (#section), не чіпаємо прокрутку
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname, hash]);

  return null;
}
