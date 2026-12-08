import { useEffect } from "react";
import * as CookieConsent from "vanilla-cookieconsent";
import "vanilla-cookieconsent/dist/cookieconsent.css";
import "./CookieConsent.css";

const GA_ID = "G-RL8GL7SHMR";

const loadGoogleAnalytics = () => {
  if (document.getElementById("ga-script")) return; // вже завантажено

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  };
  window.gtag("js", new Date());

  const script = document.createElement("script");
  script.id = "ga-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  script.onload = () => {
    window.gtag("config", GA_ID);
  };
  document.head.appendChild(script);
};

// Додано: Meta Pixel перенесено сюди з index.html — вантажиться лише після
// згоди на маркетингові cookie
const META_PIXEL_ID = "1771056250595978";

type MetaPixelQueue = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
};

const loadMetaPixel = () => {
  // вже завантажено: лише повертаємо згоду, якщо її відкликали й дали знову
  if (document.getElementById("meta-pixel-script")) {
    window.fbq?.("consent", "grant");
    return;
  }

  // Та сама черга, що в офіційному коді Meta
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as MetaPixelQueue;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement("script");
  script.id = "meta-pixel-script";
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  fbq("init", META_PIXEL_ID);
  fbq("track", "PageView");
};

// Додано: одна функція для onConsent і onChange
const applyConsent = (categories: string[]) => {
  if (categories.includes("analytics")) {
    loadGoogleAnalytics();
  }
  if (categories.includes("marketing")) {
    loadMetaPixel();
  } else {
    // якщо піксель уже працював, а згоду відкликали
    window.fbq?.("consent", "revoke");
  }
};

export default function CookieConsentBanner() {
  useEffect(() => {
    CookieConsent.run({
      // Додано: нова версія згоди, щоб банер ще раз показався тим, хто вже
      // відповідав, коли категорії «Маркетинг» не було
      revision: 1,
      guiOptions: {
        consentModal: {
          layout: "box",
          position: "bottom right",
        },
      },
      categories: {
        necessary: { enabled: true, readOnly: true },
        analytics: {
          enabled: false,
          autoClear: { cookies: [{ name: /^_ga/ }] },
        },
        // Додано: маркетингові cookie (Meta Pixel)
        marketing: {
          enabled: false,
          autoClear: { cookies: [{ name: /^_fb/ }] },
        },
      },
      language: {
        default: "uk",
        translations: {
          uk: {
            consentModal: {
              title: "Ми використовуємо файли cookie",
              // Змінено: додано згадку про рекламу (було лише про аналітику)
              description:
                "Цей посібник використовує cookie для аналітики відвідуваності та реклами. Ви можете прийняти або відхилити їх використання.",
              acceptAllBtn: "Прийняти всі",
              acceptNecessaryBtn: "Тільки необхідні",
              showPreferencesBtn: "Налаштування",
            },
            preferencesModal: {
              title: "Налаштування cookie",
              acceptAllBtn: "Прийняти всі",
              acceptNecessaryBtn: "Тільки необхідні",
              savePreferencesBtn: "Зберегти",
              sections: [
                {
                  title: "Необхідні",
                  description: "Потрібні для роботи сайту.",
                  linkedCategory: "necessary",
                },
                {
                  title: "Аналітика",
                  description:
                    "Допомагають зрозуміти, як відвідувачі використовують сайт.",
                  linkedCategory: "analytics",
                },
                // Додано
                {
                  title: "Маркетинг",
                  description:
                    "Meta Pixel допомагає оцінювати рекламу у Facebook та Instagram.",
                  linkedCategory: "marketing",
                },
              ],
            },
          },
        },
      },
      // Змінено: було окреме завантаження лише Google Analytics в обох
      // обробниках; тепер applyConsent обробляє аналітику й маркетинг
      onConsent: ({ cookie }) => applyConsent(cookie.categories),
      onChange: ({ cookie }) => applyConsent(cookie.categories),
    });
  }, []);

  return null;
}

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    // Додано: тип для Meta Pixel (fbq оголошено в useMetaPixelPageView.ts)
    _fbq?: (...args: unknown[]) => void;
  }
}
