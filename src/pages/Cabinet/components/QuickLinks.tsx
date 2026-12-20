// Додано: швидкі переходи до розділів кабінету, які раніше треба було
// шукати в меню. Показуються лише з активним доступом.
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  ChartColumn,
  Hash,
  HardDriveDownload,
  Rabbit,
  Wallet,
} from "lucide-react";

const LINKS = [
  { to: "/registry", label: "Мої кролики", Icon: Rabbit },
  { to: "/statistics", label: "Статистика", Icon: ChartColumn },
  { to: "/finances", label: "Фінанси", Icon: Wallet },
  { to: "/my-calendar", label: "Календар", Icon: CalendarClock },
  { to: "/numbering", label: "Нумерація", Icon: Hash },
  { to: "/backup", label: "Резервна копія", Icon: HardDriveDownload },
];

export default function QuickLinks() {
  return (
    <section
      className="cabinet-card cabinet-card--wide"
      aria-labelledby="cab-links-title"
    >
      <header className="cabinet-card-head">
        <div>
          <p className="cabinet-eyebrow">Розділи</p>
          <h2 id="cab-links-title" className="cabinet-card-title">
            Швидкі переходи
          </h2>
        </div>
      </header>
      <ul className="cabinet-links">
        {LINKS.map(({ to, label, Icon }) => (
          <li key={to}>
            <Link to={to} className="cabinet-link-tile">
              <span className="cabinet-link-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span>{label}</span>
              <ArrowRight
                size={16}
                className="cabinet-link-arrow"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
