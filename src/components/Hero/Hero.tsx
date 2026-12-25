import { useEffect, useState } from "react";
import "./Hero.css";
// Замінено: було my-breed.webp і my-breed-festive.webp (кролик без фону).
// Тепер фото на всю ширину; старі файли залишені в assets.
import rabbitPhoto from "../../assets/hero-rabbit.webp";
import rabbitFestivePhoto from "../../assets/hero-rabbit-festive.webp";
// Додано: пошук на фото
import SiteSearch from "../SiteSearch/SiteSearch";
import TempWarningPopup from "../TempWarningPopup/TempWarningPopup";
import RunningTicker from "../RunningTicker/RunningTicker";
// Додано: святкова гірлянда під рядком тем
import FestiveGarland from "../FestiveEffects/FestiveGarland";
import { useFestiveMode } from "../../hooks/useFestiveMode";
// Додано: бігучий рядок привітань унизу Hero (керується з адмінки)
import GreetingTicker from "../GreetingTicker/GreetingTicker";

const WMO_ICON: Record<number, string> = {
  0: "☀️",
  1: "🌤️",
  2: "⛅",
  3: "☁️",
  45: "🌫️",
  48: "🌫️",
  51: "🌦️",
  53: "🌦️",
  55: "🌧️",
  61: "🌧️",
  63: "🌧️",
  65: "🌧️",
  71: "❄️",
  73: "❄️",
  75: "❄️",
  80: "🌦️",
  81: "🌧️",
  82: "⛈️",
  95: "⛈️",
  96: "⛈️",
  99: "⛈️",
};

const Hero = () => {
  const [temp, setTemp] = useState<number | null>(null);
  const [icon, setIcon] = useState<string>("");
  const [showPopup, setShowPopup] = useState(false);
  // Додано: гірлянда лише у святковий період
  const festive = useFestiveMode();

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current_weather=true`,
        )
          .then((r) => r.json())
          .then((d) => {
            setTemp(Math.round(d.current_weather.temperature));
            setIcon(WMO_ICON[d.current_weather.weathercode] ?? "🌡️");
          })
          .catch(() => {});
      },
      () => {},
    );
  }, []);

  return (
    <section className="hero">
      <RunningTicker />
      {/* Додано: гірлянда під рядком тем (position: absolute, макет не зсуває) */}
      {festive && <FestiveGarland />}

      {temp !== null && (
        <button
          className={`hero-weather ${temp >= 25 ? "hero-weather--warn" : ""} ${temp >= 32 ? "hero-weather--critical" : ""}`}
          onClick={() => setShowPopup(true)}
          title="Натисніть для рекомендацій щодо кроликів"
        >
          {icon} {temp}°C
          {temp >= 25 && <span className="hero-weather-dot" />}
        </button>
      )}

      {showPopup && temp !== null && (
        <TempWarningPopup temp={temp} onClose={() => setShowPopup(false)} />
      )}

      <svg className="hero-leaf hero-leaf--1" viewBox="0 0 100 100">
        <path d="M50 92C15 75 5 35 50 5C95 35 85 75 50 92Z" />
        <path d="M50 92V15" className="hero-leaf-vein" />
      </svg>
      <svg className="hero-leaf hero-leaf--2" viewBox="0 0 100 100">
        <path d="M50 92C15 75 5 35 50 5C95 35 85 75 50 92Z" />
        <path d="M50 92V15" className="hero-leaf-vein" />
      </svg>
      <svg className="hero-leaf hero-leaf--3" viewBox="0 0 100 100">
        <path d="M50 92C15 75 5 35 50 5C95 35 85 75 50 92Z" />
        <path d="M50 92V15" className="hero-leaf-vein" />
      </svg>
      <svg className="hero-leaf hero-leaf--4" viewBox="0 0 100 100">
        <path d="M50 92C15 75 5 35 50 5C95 35 85 75 50 92Z" />
        <path d="M50 92V15" className="hero-leaf-vein" />
      </svg>
      <span className="hero-bokeh hero-bokeh--1" />
      <span className="hero-bokeh hero-bokeh--2" />
      <span className="hero-bokeh hero-bokeh--3" />
      <span className="hero-bokeh hero-bokeh--4" />
      <span className="hero-bokeh hero-bokeh--5" />

      {/* Замінено: було дві колонки .hero-content (.hero-text і .hero-image).
          Тепер заголовок і пошук лежать поверх фото. */}
      <div className="hero-photo">
        <img
          className="hero-photo-img"
          src={festive ? rabbitFestivePhoto : rabbitPhoto}
          alt="Мій кролик"
          width={1600}
          height={1200}
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-photo-content">
          {/* Замінено: було "🌿 Господарський довідник" */}
          <span className="hero-eyebrow">
            Екосистема для кролівників України
          </span>
          <h1>Все про кролів — від народження до догляду</h1>
          <p>Повний посібник для початківців і досвідчених кролівників.</p>
          <SiteSearch />
        </div>
      </div>
      <GreetingTicker />
    </section>
  );
};

export default Hero;
