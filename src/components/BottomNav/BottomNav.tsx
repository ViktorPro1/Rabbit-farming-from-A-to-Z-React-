// Додано: нижня панель для телефонів (до 768px, як і бургер-меню).
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { BookOpen, Search, Briefcase, Calculator, Menu } from "lucide-react";
// Додано: крапка-індикатор на «Меню» (нові оновлення сайту або повідомлення чату)
import { CHANGELOG } from "../../data/changelog";
import { useChatUnread } from "../../hooks/useChatUnread";
import "./BottomNav.css";

interface Props {
  session: Session | null;
}

const CALC_SECTION_ID = `section-${encodeURIComponent("Калькулятори")}`;

const BottomNav = ({ session }: Props) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const timer = useRef<number | undefined>(undefined);
  // Додано: який пункт підсвічено на головній. Раніше завжди світився «Довідник»,
  // навіть після натискання «Пошук» чи «Калькулятори». null = звичайний «Довідник».
  const [tab, setTab] = useState<"search" | "calc" | null>(null);
  useEffect(() => setTab(null), [pathname]);
  const chatUnread = useChatUnread(session);
  // Читається при кожному рендері: після відкриття «Оновлень» перехід змінює pathname
  const lastSeen = Number(localStorage.getItem("changelog_last_seen_id")) || 0;
  const hasNews =
    chatUnread > 0 || CHANGELOG.some((entry) => entry.id > lastSeen);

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

  const openSearch = () => {
    setTab("search");
    onHome("search", (el) => {
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
    });
  };

  const openCalculators = () => {
    setTab("calc");
    onHome(CALC_SECTION_ID, (el) => {
      // Замінено: було відкриття акордеону; тепер el — назва у стрічці розділів
      el.click();
      document
        .getElementById("section-strip")
        ?.scrollIntoView({ block: "start" });
    });
  };

  const current = (path: string) => (pathname === path ? "page" : undefined);
  // Змінено: гостя вело на /how-accounting-works, тепер на реєстрацію
  const accountPath = session ? "/registry" : "/auth?mode=register";
  // Замінено: кнопка «Профіль» (посилання) стала кнопкою «Меню», що відкриває/закриває
  // повноекранне меню з Header (бургер зверху на телефоні сховано)
  const openMenu = () => window.dispatchEvent(new Event("toggle-mobile-menu"));

  return (
    <nav className="bottom-nav" aria-label="Нижнє меню">
      <Link
        to="/"
        aria-current={tab === null ? current("/") : undefined}
        onClick={() => setTab(null)}
      >
        <BookOpen size={22} aria-hidden="true" />
        Довідник
      </Link>
      <button
        type="button"
        onClick={openSearch}
        className={tab === "search" ? "is-active" : undefined}
      >
        <Search size={22} aria-hidden="true" />
        Пошук
      </button>
      <Link to={accountPath} aria-current={current(accountPath)}>
        <Briefcase size={22} aria-hidden="true" />
        Облік
      </Link>
      <button
        type="button"
        onClick={openCalculators}
        className={tab === "calc" ? "is-active" : undefined}
      >
        <Calculator size={22} aria-hidden="true" />
        Калькулятори
      </button>
      <button type="button" className="bottom-nav-menu" onClick={openMenu}>
        <Menu size={22} aria-hidden="true" />
        Меню
        {hasNews && (
          <span className="bottom-nav-dot" role="img" aria-label="Є новини" />
        )}
      </button>
    </nav>
  );
};

export default BottomNav;
