import { useState } from "react";
import { Link } from "react-router-dom";
import { Gift, KeyRound, PenLine, Send, Mail, Sparkles } from "lucide-react";
import "./GiftCertificate.css";

// Зміна 2026-12-06: нова публічна сторінка «Подарунковий сертифікат»
// (/gift-certificate). Пояснює, що таке сертифікат, які є терміни (1, 3 і 6
// місяців), що на ньому вказується і як його замовити. Сам сертифікат
// (картинку з інвайт-кодом) створює адміністратор після оплати, тому на цій
// сторінці немає ні форми оплати, ні генерації коду. Нічого не видалено,
// існуючі сторінки не змінювались.
// Контакти ті самі, що на сторінках «Партнерство» і «Дружні платформи».
// Кнопка внизу веде на головну.

type Term = {
  months: 1 | 3 | 6;
  label: string;
  hint: string;
};

const terms: Term[] = [
  {
    months: 1,
    label: "1 місяць",
    hint: "Невеликий подарунок на місяць",
  },
  {
    months: 3,
    label: "3 місяці",
    hint: "Подарунок на цілий сезон",
  },
  {
    months: 6,
    label: "6 місяців",
    hint: "Подарунок на пів року",
  },
];

const steps = [
  {
    icon: Send,
    title: "Напишіть нам",
    text: "Оберіть термін: 1, 3 або 6 місяців. Вартість місяця така, як на сторінці «Підписка».",
  },
  {
    icon: PenLine,
    title: "Розкажіть про привітання",
    text: "За бажанням вкажіть нагоду, для кого сертифікат і від кого. Можна й без привітання.",
  },
  {
    icon: KeyRound,
    title: "Отримайте сертифікат",
    text: "Після оплати надсилаємо готову картинку з інвайт-кодом. Її можна подарувати в месенджері або роздрукувати.",
  },
];

const GiftCertificate = () => {
  // Термін для прикладу сертифіката: перемикається кнопками, щоб було видно,
  // як змінюється напис на сертифікаті.
  const [months, setMonths] = useState<Term["months"]>(3);
  const current = terms.find((t) => t.months === months) ?? terms[1];

  return (
    <main className="gc-page">
      <header className="gc-hero">
        <span className="gc-hero-badge">
          <Gift size={16} strokeWidth={2.2} />
          Подарунок кролівнику
        </span>
        <h1>Подарунковий сертифікат</h1>
        <p>
          Подаруйте близькій людині доступ до кабінету обліку: реєстр кроликів,
          родовід, парування, календар і фінанси в одному місці.
        </p>
      </header>

      <div className="gc-wrap">
        <section className="gc-section" aria-labelledby="gc-terms-title">
          <h2 id="gc-terms-title" className="gc-section-title">
            Оберіть термін
          </h2>
          <div className="gc-terms" role="group" aria-label="Термін доступу">
            {terms.map((t) => (
              <button
                key={t.months}
                type="button"
                className={`gc-term ${t.months === months ? "gc-term--active" : ""}`}
                aria-pressed={t.months === months}
                onClick={() => setMonths(t.months)}
              >
                <span className="gc-term-num">{t.months}</span>
                <span className="gc-term-label">
                  {t.months === 1
                    ? "місяць"
                    : t.months === 3
                      ? "місяці"
                      : "місяців"}
                </span>
                <span className="gc-term-hint">{t.hint}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="gc-section" aria-labelledby="gc-preview-title">
          <h2 id="gc-preview-title" className="gc-section-title">
            Як виглядає сертифікат
          </h2>
          <div className="gc-cert" aria-label="Приклад сертифіката">
            <span className="gc-cert-tag">Приклад</span>
            <div className="gc-cert-inner">
              <Sparkles className="gc-cert-spark" size={22} strokeWidth={1.8} />
              <p className="gc-cert-kicker">Подарунковий сертифікат</p>
              <p className="gc-cert-brand">Кролівництво від А до Я</p>
              <p className="gc-cert-occasion">З днем народження!</p>
              <p className="gc-cert-line">
                <span>Для</span> Олени
              </p>
              <p className="gc-cert-term">
                Доступ до кабінету обліку на <strong>{current.label}</strong>
              </p>
              <div className="gc-cert-code">
                <span>Інвайт-код</span>
                <strong>XXXX-XXXX</strong>
              </div>
              <p className="gc-cert-line">
                <span>Від</span> Івана
              </p>
            </div>
          </div>
          <p className="gc-note">
            Нагода, «для кого» і «від кого» додаються за бажанням. Справжній код
            ви отримаєте після оплати.
          </p>
        </section>

        <section className="gc-section" aria-labelledby="gc-steps-title">
          <h2 id="gc-steps-title" className="gc-section-title">
            Як замовити
          </h2>
          <ol className="gc-steps">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="gc-step">
                  <span className="gc-step-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <Icon className="gc-step-icon" size={22} strokeWidth={1.8} />
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="gc-cta">
          <h2>Замовити сертифікат</h2>
          <p>
            Напишіть, на який термін потрібен сертифікат і яке привітання на
            ньому розмістити.
          </p>
          <div className="gc-cta-actions">
            <a
              href="https://t.me/Dima_freelancer_recruiting_pit"
              target="_blank"
              rel="noopener noreferrer"
              className="gc-btn"
            >
              <Send size={16} strokeWidth={2.2} />
              Написати в Telegram
            </a>
            <a
              href="mailto:rabbit.farming.ua@gmail.com"
              className="gc-btn gc-btn--ghost"
            >
              <Mail size={16} strokeWidth={2.2} />
              Написати на пошту
            </a>
          </div>
        </section>

        <div className="gc-back">
          <Link to="/" className="gc-back-btn">
            ← На головну
          </Link>
        </div>
      </div>
    </main>
  );
};

export default GiftCertificate;
