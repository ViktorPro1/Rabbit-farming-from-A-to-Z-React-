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

          {/* Замінено: було два ряди (footer-right: посилання і кнопки разом),
              тепер три групи з заголовками. Усі пункти збережено. */}
          <div className="footer-groups">
            <nav className="footer-group" aria-labelledby="footer-about">
              <div className="footer-group-title" id="footer-about">
                Про платформу
              </div>
              <NavLink to="/about" className="footer-link">
                Про проєкт
              </NavLink>
              <NavLink to="/international" className="footer-link">
                Інтернаціонал
              </NavLink>
              <NavLink to="/security-ai" className="footer-link">
                Безпека та ШІ
              </NavLink>
              <NavLink to="/behind-the-scenes" className="footer-dev-link">
                <span className="footer-dev-label">За лаштунками</span>
              </NavLink>
            </nav>

            <nav className="footer-group" aria-labelledby="footer-legal">
              <div className="footer-group-title" id="footer-legal">
                Правове
              </div>
              {/* Змінено: поміняно місцями «Умови» та «Конфіденційність» */}
              <NavLink to="/terms-of-use" className="footer-link">
                Умови
              </NavLink>
              <NavLink to="/privacy-policy" className="footer-link">
                Конфіденційність
              </NavLink>
              {/* Змінено: «Захист від шахрайства» перенесено після «Налаштування cookie» */}
              {/* Додано: зміна згоди на cookie після закриття банера */}
              <button
                type="button"
                className="footer-cookie-btn"
                onClick={openCookieSettings}
              >
                Налаштування cookie
              </button>
              {/* Додано: посилання на сторінку «Захист від шахрайства та Self-XSS» */}
              <NavLink to="/anti-fraud" className="footer-link">
                Захист від шахрайства
              </NavLink>
            </nav>

            <div
              className="footer-group footer-group--contact"
              role="group"
              aria-labelledby="footer-contact"
            >
              <div className="footer-group-title" id="footer-contact">
                Зв'язок і застосунок
              </div>
              <button
                type="button"
                className="footer-feedback-btn"
                onClick={() => setFeedbackOpen(true)}
              >
                Зворотний зв'язок
              </button>
              <NavLink to="/android-app" className="footer-apk-btn">
                Android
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
