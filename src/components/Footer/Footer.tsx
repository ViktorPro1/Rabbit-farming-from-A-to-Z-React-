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

// Додано: константи посилань на офіційні спільноти, техпідтримку та пошту
const TG_COMMUNITY_URL = "https://t.me/rabbit_farming_from_a_to_z";
const FB_GROUP_URL = "https://www.facebook.com/groups/998532079304207";
const FB_PAGE_URL =
  "https://www.facebook.com/profile.php?id=61592878103464&locale=uk_UA";
const SUPPORT_BOT_URL = "https://telegram.me/krolivnytstvo_support_bot";
const CONTACT_EMAIL = "rabbit.farming.ua@gmail.com";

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
              {/* Змінено: замість рядкових підписів «TG-спільнота», «FB-група», «FB-сторінка»
                  тепер кольорові круглі іконки з короткими підписами під ними («Спільнота», «Група», «Сторінка»). */}
              <div
                className="footer-socials"
                role="group"
                aria-label="Наші спільноти"
              >
                <a
                  href={TG_COMMUNITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label="Офіційна спільнота у Telegram"
                  title="Офіційна спільнота у Telegram"
                >
                  <span className="footer-social-icon footer-social-icon--tg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M9.04 15.5 8.9 19.1c.4 0 .6-.2.8-.4l2-1.9 4.2 3.1c.8.4 1.4.2 1.6-.8l3-14c.3-1.3-.5-1.8-1.3-1.5L2.6 9.7c-1.3.5-1.3 1.2-.2 1.5l4.6 1.4L17.5 6.7c.5-.3.9-.1.5.3" />
                    </svg>
                  </span>
                  <span className="footer-social-label">Спільнота</span>
                </a>
                <a
                  href={FB_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label="Основна спільнота у Facebook"
                  title="Основна спільнота у Facebook"
                >
                  <span className="footer-social-icon footer-social-icon--fb">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M13.7 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6H17V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7.2v3.2H10V21z" />
                    </svg>
                  </span>
                  <span className="footer-social-label">Група</span>
                </a>
                <a
                  href={FB_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                  aria-label="Наша сторінка у Facebook"
                  title="Наша сторінка у Facebook"
                >
                  <span className="footer-social-icon footer-social-icon--fb">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="18"
                      height="18"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M13.7 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6H17V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7.2v3.2H10V21z" />
                    </svg>
                  </span>
                  <span className="footer-social-label">Сторінка</span>
                </a>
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
              {/* Додано: посилання на Telegram-бот техпідтримки та електронну пошту */}
              <a
                href={SUPPORT_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link footer-contact-link"
                aria-label="Техпідтримка в Telegram-боті"
                title="Техпідтримка в Telegram-боті"
              >
                <span>Техпідтримка</span>
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="footer-link footer-contact-link"
                aria-label={`Написати на пошту ${CONTACT_EMAIL}`}
                title={CONTACT_EMAIL}
              >
                <span>Пошта</span>
              </a>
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
