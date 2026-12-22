// Додано: великі плитки на головній (швидкий доступ). Нічого зі списку розділів не замінюють.
import { Fragment, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  Rabbit,
  Siren,
  HeartPulse,
  Dna,
  Calculator,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import "./HomeTiles.css";

interface Props {
  loggedIn: boolean;
  onOpenGroup: (groupTitle: string) => void;
}

// group — точна назва групи з data/sectionCards, hue — відтінок плитки
const GROUP_TILES: {
  title: string;
  desc: string;
  group: string;
  hue: number;
  Icon: LucideIcon;
}[] = [
  {
    title: "Здоров'я та лікування",
    desc: "Хвороби, симптоми, допомога",
    group: "Лікування та ветеринарна допомога",
    hue: 190,
    Icon: HeartPulse,
  },
  {
    title: "Калькулятори",
    desc: "Дати окролу, прибуток, дози",
    group: "Калькулятори",
    hue: 38,
    Icon: Calculator,
  },
];

// loggedIn поки не використовується: плитку обліку замінено (облік є в нижній панелі та меню)
const HomeTiles = ({ onOpenGroup }: Props) => (
  <nav className="home-tiles" aria-label="Швидкий доступ">
    {/* Замінено: була плитка «Облік господарства», тепер «Розведення і генетика» */}
    <button
      type="button"
      className="home-tile home-tile--main"
      onClick={() => onOpenGroup("Розведення")}
    >
      <Dna className="home-tile-mark" aria-hidden="true" />
      <span className="home-tile-title">Розведення і генетика</span>
      <span className="home-tile-desc">
        Парування, окроли, відлучення та догляд за молодняком
      </span>
      <span className="home-tile-cta">
        Відкрити розділ
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </button>

    <Link to="/first-aid" className="home-tile home-tile--alert">
      <Siren className="home-tile-mark" aria-hidden="true" />
      <span className="home-tile-title">Екстрена допомога</span>
      <span className="home-tile-desc">Що робити при тривожних симптомах</span>
    </Link>

    {GROUP_TILES.map(({ title, desc, group, hue, Icon }, index) => (
      <Fragment key={group}>
        <button
          type="button"
          className="home-tile home-tile--soft"
          style={{ "--tile-hue": hue } as CSSProperties}
          onClick={() => onOpenGroup(group)}
        >
          <Icon className="home-tile-mark" aria-hidden="true" />
          <span className="home-tile-title">{title}</span>
          <span className="home-tile-desc">{desc}</span>
        </button>
        {/* Замінено: тут була мала плитка «Розведення і генетика» */}
        {index === 0 && (
          <Link
            to="/breeds"
            className="home-tile home-tile--soft"
            style={{ "--tile-hue": 325 } as CSSProperties}
          >
            <Rabbit className="home-tile-mark" aria-hidden="true" />
            <span className="home-tile-title">Породи кролів</span>
            <span className="home-tile-desc">Огляд популярних порід</span>
          </Link>
        )}
      </Fragment>
    ))}
  </nav>
);

export default HomeTiles;
