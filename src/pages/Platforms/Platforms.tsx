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
        <p>
          Інші платформи про кролівництво, з якими ми обмінялися посиланнями
        </p>
      </div>

      <div className="platforms-wrap">
        {/* порожній стан, поки в масиві platforms немає
            жодного запису (до отримання опису від RabbitFarm) */}
        {platforms.length === 0 && (
          <p className="platforms-note">
            Незабаром тут з'являться посилання на інші платформи про
            кролівництво.
          </p>
        )}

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

        <p className="platforms-note">
          Це незалежні проекти. Ми додаємо посилання на них за взаємною
          домовленістю й не відповідаємо за їхній вміст.
        </p>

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
