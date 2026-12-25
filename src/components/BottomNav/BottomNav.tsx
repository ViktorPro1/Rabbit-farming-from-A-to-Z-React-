// Додано: нижня панель для телефонів (до 768px, як і бургер-меню).
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
// Замінено: замість іконки Search тепер CalendarDays (залогінені) і CreditCard (гості)
import {
  BookOpen,
  CalendarDays,
  CreditCard,
  Briefcase,
  Calculator,
  Menu,
} from "lucide-react";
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
  const [tab, setTab] = useState<"calc" | null>(null);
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

  // Прибрано openSearch: кнопку «Пошук» замінено на «Календар» / «Підписка»,
  // а поле пошуку й так є зверху на головній.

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
  // Додано: другий пункт залежить від того, чи людина увійшла
  const secondPath = session ? "/my-calendar" : "/subscription";
  const SecondIcon = session ? CalendarDays : CreditCard;
  // Замінено: кнопка «Профіль» (посилання) стала кнопкою «Меню», що відкриває/закриває
  // повноекранне меню з Header (бургер зверху на телефоні сховано)
  const openMenu = () => window.dispatchEvent(new Event("toggle-mobile-menu"));

  // Додано: якщо відкрите повноекранне меню, натискання будь-якого пункту панелі, крім
  // «Меню», спершу закриває його. Раніше меню закривалось лише зміною адреси, тож
  // «Довідник» на головній (адреса та сама) здавався неробочим.
  const closeMenuOnNav = (e: React.MouseEvent<HTMLElement>) => {
    const item = (e.target as HTMLElement).closest("a, button");
    if (!item || item.classList.contains("bottom-nav-menu")) return;
    if (document.body.classList.contains("mobile-menu-open")) {
      window.dispatchEvent(new Event("toggle-mobile-menu"));
    }
  };

  return (
    <nav
      className="bottom-nav"
      aria-label="Нижнє меню"
      onClickCapture={closeMenuOnNav}
    >
      <Link
        to="/"
        aria-current={tab === null ? current("/") : undefined}
        onClick={() => {
          setTab(null);
          // Додано: на головній адреса не змінюється, тож без цього сторінка лишалась
          // на розділі «Калькулятори». Тепер «Довідник» повертає на початок головної.
          if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <BookOpen size={22} aria-hidden="true" />
        Довідник
      </Link>
      {/* Замінено: була кнопка «Пошук». Залогінений бачить «Календар», гість — «Підписка» */}
      <Link to={secondPath} aria-current={current(secondPath)}>
        <SecondIcon size={22} aria-hidden="true" />
        {session ? "Календар" : "Підписка"}
      </Link>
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
