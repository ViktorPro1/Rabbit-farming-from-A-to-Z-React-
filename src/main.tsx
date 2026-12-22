import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import * as Sentry from "@sentry/react";
import "./index.css";
import App from "./App.tsx";
import { registerSW } from "virtual:pwa-register";
import { HelmetProvider } from "react-helmet-async";

if (import.meta.env.PROD) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
  });
}

// Додано: попередження від Self-XSS у консолі браузера.
// Змінено: прибрано умову if (import.meta.env.PROD), щоб повідомлення показувалося
// і локально на localhost:5173 (dev), а не лише в production-збірці.
console.log(
  "%cЗупиніться!",
  "color: red; font-size: 40px; font-weight: bold; -webkit-text-stroke: 1px black;",
);
console.log(
  "%cЦю функцію браузера призначено для розробників. Якщо хтось сказав вам щось скопіювати й сюди вставити, щоб увімкнути приховану функцію або «зламати» чийсь обліковий запис, — це шахраї. Так ви можете передати їм доступ до свого профілю.",
  "font-size: 16px;",
);
// Змінено: посилання перенаправлено з /security-ai на нову сторінку /anti-fraud
console.log(
  `%cДокладніше про захист від шахрайства: ${window.location.origin}/anti-fraud`,
  "font-size: 14px;",
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
);

window.addEventListener("load", () => {
  registerSW({
    onNeedRefresh() {
      window.dispatchEvent(new CustomEvent("sw-update"));
    },
    onRegisterError(error) {
      // тихо логуємо, щоб не було "Uncaught (in promise)"
      console.warn("SW registration failed:", error);
    },
  });
});
