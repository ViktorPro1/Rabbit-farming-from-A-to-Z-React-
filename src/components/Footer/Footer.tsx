import { useState } from "react";
import { NavLink } from "react-router-dom";
import FeedbackModal from "../FeedbackModal/FeedbackModal";
// Додано: логування помилки відкриття налаштувань cookie
import { logError } from "../../lib/logError";
// Змінено: було import logo from "../../assets/logo.webp" (1024x1536, 205 КБ)
// для іконки 58 px. Тепер logo-footer.webp (116x174, 6 КБ) — запас ×2 для
// щільних екранів. Оригінал logo.webp залишено в assets, не видалено.
import logo from "../../assets/logo-footer.webp";
import "./Footer.css";

const Footer = () => {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  // Додано: відкриває вікно налаштувань cookie. Динамічний імпорт, щоб
  // бібліотека не потрапила в головний бандл (банер теж lazy в App.tsx).
  const openCookieSettings = () => {
    import("vanilla-cookieconsent")
      .then((cc) => cc.showPreferences())
      .catch((err) => logError("Footer.openCookieSettings", err));
  };

  return (
    <>
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand">
            <img
              src={logo}
              alt="Кролівництво від А до Я"
              // Додано: розміри й lazy — футер нижче екрана, картинка не
              // потрібна для першого малювання.
              width={58}
              height={58}
              loading="lazy"
              decoding="async"
              className="footer-brand-icon"
            />
            <div>
              <div className="footer-brand-name">Кролівництво від А до Я</div>
              <div className="footer-brand-sub">
                Довідник для кролівників України
              </div>
              <div className="footer-brand-origin">Хмельниччина</div>
              <div className="footer-brand-origin">
                Продумано до найменших дрібниць.
              </div>
            </div>
          </div>

          {/* Додано: обгортка footer-right — два ряди: текстові посилання
              зверху, кнопки під ними. Блок зсунуто ліворуч до бренду. */}
          <div className="footer-right">
            <div className="footer-links">
              <NavLink to="/about">Про проєкт</NavLink>
              <NavLink to="/privacy-policy">Конфіденційність</NavLink>
              <NavLink to="/terms-of-use">Умови</NavLink>
              {/* Додано: посилання на сторінку «Безпека та ШІ» */}
              <NavLink to="/security-ai">Безпека та ШІ</NavLink>
              {/* Додано: зміна згоди на cookie після закриття банера */}
              <button
                type="button"
                className="footer-cookie-btn"
                onClick={openCookieSettings}
              >
                Налаштування cookie
              </button>
            </div>

            {/* Змінено: кнопки винесено у другий ряд під текстові посилання.
                Клас footer-links збережено, щоб вигляд кнопок не змінився. */}
            <div className="footer-links footer-actions">
              <button
                className="footer-feedback-btn"
                onClick={() => setFeedbackOpen(true)}
              >
                ✉ Зворотний зв'язок
              </button>
              <NavLink to="/behind-the-scenes" className="footer-dev-link">
                <span className="footer-dev-pulse" aria-hidden="true" />
                <span className="footer-dev-label">
                  &lt;/&gt; за лаштунками
                </span>
              </NavLink>
              <NavLink to="/android-app" className="footer-apk-btn">
                📱 Android
              </NavLink>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          {/* Додано: ветеринарне застереження над копірайтом */}
          <p className="footer-disclaimer">
            Матеріали мають довідковий характер і не замінюють консультацію
            ветеринара.
          </p>
          {/* Змінено: було "© 2026", тепер рік підставляється автоматично */}
          <span className="footer-text">
            © {new Date().getFullYear()} Кролівництво від А до Я
          </span>
        </div>
      </footer>

      <FeedbackModal
        isOpen={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
      />
    </>
  );
};

export default Footer;
