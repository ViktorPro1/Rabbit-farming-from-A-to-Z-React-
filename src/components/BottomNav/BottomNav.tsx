// Додано: нижня панель для телефонів (до 768px, як і бургер-меню).
import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { BookOpen, Search, Briefcase, Calculator, User } from "lucide-react";
import "./BottomNav.css";

interface Props {
  session: Session | null;
}

const CALC_SECTION_ID = `section-${encodeURIComponent("Калькулятори")}`;

const BottomNav = ({ session }: Props) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Головна вантажиться ліниво, тому чекаємо на елемент (до 3 секунд)
  const onHome = (id: string, action: (el: HTMLElement) => void) => {
    window.clearTimeout(timer.current);
    if (pathname !== "/") navigate("/");
    let tries = 0;
    const run = () => {
      const el = document.getElementById(id);
      if (el) action(el);
      else if (tries++ < 30) timer.current = window.setTimeout(run, 100);
    };
    run();
  };

  const openSearch = () =>
    onHome("search", (el) => {
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
    });

  const openCalculators = () =>
    onHome(CALC_SECTION_ID, (el) => {
      el.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')?.click();
      el.scrollIntoView({ block: "start" });
    });

  const current = (path: string) => (pathname === path ? "page" : undefined);
  const accountPath = session ? "/registry" : "/how-accounting-works";
  const profilePath = session ? "/cabinet" : "/auth";

  return (
    <nav className="bottom-nav" aria-label="Нижнє меню">
      <Link to="/" aria-current={current("/")}>
        <BookOpen size={22} aria-hidden="true" />
        Довідник
      </Link>
      <button type="button" onClick={openSearch}>
        <Search size={22} aria-hidden="true" />
        Пошук
      </button>
      <Link to={accountPath} aria-current={current(accountPath)}>
        <Briefcase size={22} aria-hidden="true" />
        Облік
      </Link>
      <button type="button" onClick={openCalculators}>
        <Calculator size={22} aria-hidden="true" />
        Калькулятори
      </button>
      <Link to={profilePath} aria-current={current(profilePath)}>
        <User size={22} aria-hidden="true" />
        Профіль
      </Link>
    </nav>
  );
};

export default BottomNav;
