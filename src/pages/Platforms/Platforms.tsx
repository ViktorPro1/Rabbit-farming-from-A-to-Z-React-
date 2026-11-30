import { Link } from "react-router-dom";
import "./Platforms.css";

// Зміна 2026-11-29: нова сторінка «Дружні платформи» (/platforms) — обмін
// посиланнями з іншими платформами про кролівництво. Це не партнерство і не
// спільнота, тому окрема сторінка. Нічого не видалено, існуючі сторінки не
// змінювались.
// Запис RabbitFarm закоментовано до отримання від них опису: сторінка і пункти
// меню працюють, поки список порожній, показується коротке повідомлення.
// Щоб додати: розкоментуйте запис, замініть desc на текст від RabbitFarm.
// Нова платформа додається ще одним записом у цей масив.
type Platform = {
  title: string;
  desc: string;
  href: string;
  features: string[];
};

const platforms: Platform[] = [
  // {
  //   title: "RabbitFarm",
  //   desc: "Веб-застосунок для обліку кролиної ферми: профілі кроликів, записи про парування, окроли та відлучення, групи молодняку і панель подій, що нагадує, на що звернути увагу.",
  //   href: "https://rabbitfarm.xyz/",
  //   features: [
  //     "Профілі кроликів",
  //     "Записи про парування",
  //     "Записи про окроли",
  //     "Записи про відлучення",
  //     "Групи молодняку",
  //     "Панель подій",
  //   ],
  // },
];

const Platforms = () => {
  return (
    <main className="platforms-page">
      <div className="platforms-header">
        <h1>Дружні платформи</h1>
        <p>Обмін посиланнями з іншими платформами про кролівництво</p>
      </div>

      <div className="platforms-wrap">
        {/* Зміна 2026-11-29: замість повідомлення «Незабаром…» — запрошення до
            обміну посиланнями. Показується завжди, і коли список порожній, і
            коли платформи вже є. Контакти ті самі, що на сторінці «Партнерство». */}
        <section className="platforms-invite">
          <h2>Відкриті до обміну посиланнями</h2>
          <p>
            Наша платформа розвивається: ми додаємо нові розділи й можливості,
            щоб кролівникам було простіше вести господарство. Тому будемо раді
            обміну посиланнями з іншими платформами про кролівництво.
          </p>
          <p>
            Умова одна: дружня і взаємоввічлива співпраця. Ми розміщуємо
            посилання лише за попереднім погодженням: узгоджуємо з автором
            назву, опис і зображення, показуємо, як це виглядатиме, і
            публікуємо після підтвердження. Очікуємо такого ж ставлення у
            відповідь.
          </p>
          <p>Якщо вам цікаво, напишіть нам.</p>
          <div className="platforms-invite-actions">
            <a
              href="https://t.me/Dima_freelancer_recruiting_pit"
              target="_blank"
              rel="noopener noreferrer"
              className="platforms-invite-btn"
            >
              Написати в Telegram
            </a>
            <a
              href="mailto:rabbit.farming.ua@gmail.com"
              className="platforms-invite-btn platforms-invite-btn--ghost"
            >
              Написати на пошту
            </a>
          </div>
        </section>

        <div className="platforms-list">
          {platforms.map((p) => (
            <a
              key={p.href}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="platforms-card"
            >
              <div className="platforms-card-main">
                <h2>{p.title}</h2>
                <p>{p.desc}</p>
                <span className="platforms-card-link">Перейти на сайт</span>
              </div>
              <ul className="platforms-ledger" aria-label="Можливості">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </a>
          ))}
        </div>

        {platforms.length > 0 && (
          <p className="platforms-note">
            Це незалежні проєкти. Ми додаємо посилання на них за взаємною
            домовленістю й не відповідаємо за їхній вміст.
          </p>
        )}

        <div className="platforms-back">
          <Link to="/" className="platforms-back-btn">
            ← На головну
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Platforms;
