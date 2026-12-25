// Бігучий рядок привітань у нижній частині Hero.
// Текст і вмикання керуються з адмінки (див. GreetingTickerSection).
import type { CSSProperties } from "react";
import { useGreetingTicker } from "../../hooks/useGreetingTicker";
import "./GreetingTicker.css";

// Скільки разів текст повторюється в одній групі, щоб заповнити широкий екран
const REPEATS = 6;
// Орієнтовна швидкість прокрутки, px за секунду
const PX_PER_SECOND = 40;
const APPROX_CHAR_PX = 9;

export default function GreetingTicker() {
  const { enabled, text } = useGreetingTicker();
  if (!enabled || text === "") return null;

  const groupWidth = text.length * APPROX_CHAR_PX * REPEATS + REPEATS * 60;
  const duration = Math.max(20, Math.round(groupWidth / PX_PER_SECOND));
  const style = { "--greeting-duration": `${duration}s` } as CSSProperties;

  const group = (hidden: boolean) => (
    <div className="greeting-group" aria-hidden={hidden || undefined}>
      {Array.from({ length: REPEATS }, (_, i) => (
        <span className="greeting-item" key={i}>
          {text}
          <span className="greeting-sep">•</span>
        </span>
      ))}
    </div>
  );

  // Змінено: aria-label був «Привітання»; стрічка показує й інші оголошення
  return (
    <div
      className="greeting-ticker"
      role="region"
      aria-label="Оголошення"
      style={style}
    >
      <div className="greeting-track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
