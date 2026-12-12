import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BellRing,
  BookOpen,
  Check,
  Globe,
  LayoutDashboard,
  Mail,
  Smartphone,
} from "lucide-react";
import {
  CONTACT_EMAIL,
  LANGS,
  MAIL_SUBJECT,
  translations,
} from "./translations";
import type { Lang } from "./translations";
import "./International.css";

// Іконки для чотирьох блоків «що пропонує платформа» — за порядком у translations.ts
const INSIDE_ICONS = [BookOpen, LayoutDashboard, BellRing, Smartphone];

// Додано 2026-12-09: вбудовані SVG-прапорці замість текстових кодів (EN/PL/CS/DE/FR/IT/ES; з 2026-12-12 ще SK/HU/RO),
// щоб кольорові прапори однаково відображалися на Windows (де emoji-прапори показуються літерами)
// та на мобільних пристроях без додаткових файлів і мережевих запитів.
const FLAGS: Record<Lang, ReactNode> = {
  en: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0,0 L24,16 M24,0 L0,16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0,0 L24,16 M24,0 L0,16" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M12,0 V16 M0,8 H24" stroke="#fff" strokeWidth="5" />
      <path d="M12,0 V16 M0,8 H24" stroke="#c8102e" strokeWidth="3" />
    </svg>
  ),
  pl: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="8" fill="#ffffff" />
      <rect y="8" width="24" height="8" fill="#dc143c" />
    </svg>
  ),
  cs: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="8" fill="#ffffff" />
      <rect y="8" width="24" height="8" fill="#d7141a" />
      <polygon points="0,0 12,8 0,16" fill="#11457e" />
    </svg>
  ),
  de: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="5.34" fill="#000000" />
      <rect y="5.33" width="24" height="5.34" fill="#dd0000" />
      <rect y="10.66" width="24" height="5.34" fill="#ffce00" />
    </svg>
  ),
  fr: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="8" height="16" fill="#0055a4" />
      <rect x="8" width="8" height="16" fill="#ffffff" />
      <rect x="16" width="8" height="16" fill="#ef4135" />
    </svg>
  ),
  it: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="8" height="16" fill="#009246" />
      <rect x="8" width="8" height="16" fill="#ffffff" />
      <rect x="16" width="8" height="16" fill="#ce2b37" />
    </svg>
  ),
  es: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="4" fill="#aa151b" />
      <rect y="4" width="24" height="8" fill="#f1bf00" />
      <rect y="12" width="24" height="4" fill="#aa151b" />
      <rect x="5.5" y="5.5" width="3" height="5" rx="0.8" fill="#aa151b" />
    </svg>
  ),
  // Додано 2026-12-12: прапорці SK, HU, RO (спрощені, у тому ж форматі viewBox 24x16).
  // Румунський прапор показується і для Молдови: вкладка «Română» покриває обидві країни.
  sk: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="5.34" fill="#ffffff" />
      <rect y="5.33" width="24" height="5.34" fill="#0b4ea2" />
      <rect y="10.66" width="24" height="5.34" fill="#ee1c25" />
      <path
        d="M4.5,3.5 H10.5 V8.5 Q10.5,12 7.5,13.2 Q4.5,12 4.5,8.5 Z"
        fill="#ee1c25"
        stroke="#ffffff"
        strokeWidth="0.8"
      />
      <path d="M7.5,5 V10 M5.8,6.6 H9.2" stroke="#ffffff" strokeWidth="1" />
    </svg>
  ),
  hu: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="5.34" fill="#ce2939" />
      <rect y="5.33" width="24" height="5.34" fill="#ffffff" />
      <rect y="10.66" width="24" height="5.34" fill="#477050" />
    </svg>
  ),
  ro: (
    <svg viewBox="0 0 24 16" aria-hidden="true">
      <rect width="8" height="16" fill="#002b7f" />
      <rect x="8" width="8" height="16" fill="#fcd116" />
      <rect x="16" width="8" height="16" fill="#ce1126" />
    </svg>
  ),
};

// Мова з адресного рядка (#pl), щоб партнерові можна було надіслати пряме
// посилання на потрібну мову. Читаємо лише в браузері (на преренді window немає).
const getLangFromHash = (): Lang | null => {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.replace("#", "").toLowerCase();
  return (LANGS as string[]).includes(hash) ? (hash as Lang) : null;
};

const International = () => {
  const [lang, setLang] = useState<Lang>("en");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Початкова мова з #-посилання; початковий стан "en" лишається однаковим
  // для пререндеру та першого рендеру в браузері, тому розбіжності гідратації немає.
  useEffect(() => {
    const fromHash = getLangFromHash();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromHash) setLang(fromHash);
  }, []);

  const selectLang = (next: Lang, moveFocus = false) => {
    setLang(next);
    window.history.replaceState(null, "", `#${next}`);
    if (moveFocus) tabRefs.current[next]?.focus();
  };

  // Клавіатура для вкладок: стрілки, Home, End
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const index = LANGS.indexOf(lang);
    let nextIndex = -1;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % LANGS.length;
    if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + LANGS.length) % LANGS.length;
    if (e.key === "Home") nextIndex = 0;
    if (e.key === "End") nextIndex = LANGS.length - 1;
    if (nextIndex === -1) return;
    e.preventDefault();
    selectLang(LANGS[nextIndex], true);
  };

  const c = translations[lang];
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(MAIL_SUBJECT)}`;

  return (
    <main className="intl-page">
      {/* ШАПКА: українською лише службовий підпис, решта — мовою вкладки */}
      <header className="intl-hero">
        <div className="intl-hero-inner">
          <span className="intl-eyebrow">
            <Globe size={16} aria-hidden="true" />
            Інтернаціонал
          </span>
          <h1 lang={lang}>{c.title}</h1>
          <p className="intl-lead" lang={lang}>
            {c.lead}
          </p>
        </div>
      </header>

      <div className="intl-wrap">
        {/* ПЕРЕМИКАЧ МОВИ СТОРІНКИ: лише для цих 10 статичних вкладок */}
        <div
          className="intl-tabs"
          role="tablist"
          aria-label="Мова сторінки / Language"
        >
          {LANGS.map((code) => {
            const isActive = lang === code;
            return (
              <button
                key={code}
                ref={(el) => {
                  tabRefs.current[code] = el;
                }}
                type="button"
                role="tab"
                id={`intl-tab-${code}`}
                aria-selected={isActive}
                aria-controls="intl-panel"
                tabIndex={isActive ? 0 : -1}
                className={`intl-tab${isActive ? " is-active" : ""}`}
                onClick={() => selectLang(code)}
                onKeyDown={onTabKeyDown}
              >
                {/* Змінено 2026-12-09: замінено текстовий бейдж .intl-tab-code на SVG-прапор */}
                <span className="intl-tab-flag" aria-hidden="true">
                  {FLAGS[code]}
                </span>
                {/* Змінено 2026-12-12: підпис отримав клас intl-tab-label, а поруч додано
                    короткий код мови (EN, PL, SK...). На телефонах ≤420px з десятьма вкладками
                    повні назви не вміщаються (Slovenčina), тому там показується код, а назва
                    лишається в доступному імені кнопки (візуально прихована в CSS). */}
                <span className="intl-tab-label" lang={code}>
                  {translations[code].label}
                </span>
                <span className="intl-tab-code" aria-hidden="true">
                  {code.toUpperCase()}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="intl-panel"
          role="tabpanel"
          aria-labelledby={`intl-tab-${lang}`}
          lang={lang}
          className="intl-panel"
        >
          {/* КЛЮЧОВІ ФАКТИ */}
          <section className="intl-facts" aria-label="Key facts">
            {c.facts.map((fact) => (
              <div key={fact.value} className="intl-fact">
                <strong className="intl-fact-value">{fact.value}</strong>
                <span className="intl-fact-label">{fact.label}</span>
              </div>
            ))}
          </section>

          {/* ПРО ПРОЄКТ */}
          <section className="intl-card">
            <h2>{c.aboutTitle}</h2>
            <div className="intl-prose">
              {c.about.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* ЩО ПРОПОНУЄ ПЛАТФОРМА */}
          <section className="intl-section">
            <h2 className="intl-section-title">{c.insideTitle}</h2>
            <div className="intl-inside-grid">
              {c.inside.map((item, i) => {
                const Icon = INSIDE_ICONS[i] ?? BookOpen;
                return (
                  <article key={item.title} className="intl-inside-card">
                    <div className="intl-icon-badge" aria-hidden="true">
                      <Icon size={20} />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* ЧОМУ САЙТ ЛИШЕ УКРАЇНСЬКОЮ */}
          <section className="intl-card intl-why">
            <h2>{c.whyTitle}</h2>
            <p className="intl-section-intro">{c.whyIntro}</p>
            <div className="intl-why-grid">
              {c.why.map((reason, i) => (
                <article key={reason.title} className="intl-why-item">
                  <span className="intl-why-num" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <h3>{reason.title}</h3>
                  <p>{reason.text}</p>
                </article>
              ))}
            </div>
            <p className="intl-why-outro">{c.whyOutro}</p>
          </section>

          {/* НАПРЯМКИ СПІВПРАЦІ */}
          <section className="intl-card">
            <h2>{c.partnerTitle}</h2>
            <p className="intl-section-intro">{c.partnerIntro}</p>
            <ul className="intl-partner-list">
              {c.partner.map((item) => (
                <li key={item}>
                  <span className="intl-check" aria-hidden="true">
                    <Check size={16} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* КОНТАКТИ ТА ПОВЕРНЕННЯ НА ГОЛОВНУ */}
          <section className="intl-cta">
            <div className="intl-cta-body">
              <h2>{c.contactTitle}</h2>
              <p>{c.contactText}</p>
              <p className="intl-email-note">{CONTACT_EMAIL}</p>
            </div>
            <div className="intl-cta-actions">
              <a href={mailHref} className="intl-btn intl-btn-primary">
                <Mail size={18} aria-hidden="true" />
                {c.contactButton}
              </a>
              <Link to="/" className="intl-btn intl-btn-secondary">
                <ArrowLeft size={18} aria-hidden="true" />
                {c.siteButton}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default International;
