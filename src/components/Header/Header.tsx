import { useEffect, useState, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { logError } from "../../lib/logError";
import type { Session } from "@supabase/supabase-js";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { CHANGELOG } from "../../data/changelog";
import FontSizeToggle from "../../features/font-size/FontSizeToggle";
// Додано: фото особистого кабінету в аватарі (шлях у user_metadata.avatar_path)
import { useAvatarUrl } from "../../hooks/useAvatarUrl";
// Додано: лічильник нових повідомлень чату й червоний кружечок
import { useChatUnread } from "../../hooks/useChatUnread";
import ChatUnreadBadge from "../ChatUnreadBadge/ChatUnreadBadge";
// Додано: вікно налаштувань кабінету відкривається з аватарки
import SettingsModal from "../SettingsModal/SettingsModal";
import {
  Users,
  Bell,
  CreditCard,
  Rabbit,
  ShieldCheck,
  LogIn,
  LogOut,
  Crown,
  Handshake,
  Star,
  MessageSquareHeart,
  ChevronDown,
  Image,
  MessagesSquare,
  Settings,
  Workflow,
  // Зміна 2026-11-29: іконки для нового пункту і груп-акордеонів у drawer
  Link2,
  CircleUser,
  Info,
  Gift,
  Store,
} from "lucide-react";
import "./Header.css";

interface Props {
  session: Session | null;
}

const LATEST_CHANGELOG_ID = CHANGELOG[CHANGELOG.length - 1]?.id ?? 0;

const Header = ({ session }: Props) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false); // дропдаун "Оновлення"
  const [showMore, setShowMore] = useState(false); // дропдаун "Ще"
  const [showUserMenu, setShowUserMenu] = useState(false); // дропдаун аватара
  const [menuOpen, setMenuOpen] = useState(false); // мобільний drawer
  // Зміна 2026-11-29: у drawer пункти зібрано в дві групи-акордеони, щоб меню
  // вміщалось на екрані без прокрутки. Відкрита група — одна, або жодної.
  const { pathname } = useLocation();
  const groupOfPath = (p: string): "profile" | "about" | null => {
    if (["/registry", "/admin", "/chat"].includes(p)) return "profile";
    if (
      ["/reviews", "/vizytka", "/how-accounting-works", "/nps-survey"].includes(
        p,
      )
    )
      return "about";
    return null;
  };
  const [openGroup, setOpenGroup] = useState<"profile" | "about" | null>(null);
  const toggleGroup = (g: "profile" | "about") =>
    setOpenGroup((prev) => (prev === g ? null : g));
  // Додано: вікно налаштувань (фото, ім'я, push)
  const [showSettings, setShowSettings] = useState(false);
  const [unreadCount, setUnreadCount] = useState(() => {
    const lastSeenId =
      Number(localStorage.getItem("changelog_last_seen_id")) || 0;
    return CHANGELOG.filter((e) => e.id > lastSeenId).length;
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", session.user.id)
      // Змінено: maybeSingle замість single — відсутній рядок (звичайний
      // користувач) це не помилка, а справжні збої тепер логуються
      .maybeSingle()
      .then(
        ({ data, error }) => {
          if (cancelled) return;
          if (error) {
            logError("Header.checkAdmin", error);
            return;
          }
          setIsAdmin(!!data);
        },
        (err) => {
          logError("Header.checkAdmin", err);
        },
      );
    return () => {
      cancelled = true;
      setIsAdmin(false);
    };
  }, [session]);

  // Закриття будь-якого відкритого дропдауна кліком поза ним
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setShowDropdown(false);
      }
      if (moreRef.current && !moreRef.current.contains(target)) {
        setShowMore(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Блокування скролу коли меню відкрите
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function markChangelogSeen() {
    localStorage.setItem("changelog_last_seen_id", String(LATEST_CHANGELOG_ID));
    setUnreadCount(0);
  }

  function toggleDropdown() {
    if (!showDropdown) {
      markChangelogSeen();
    }
    setShowMore(false);
    setShowUserMenu(false);
    setShowDropdown((prev) => !prev);
  }

  function toggleMore() {
    setShowDropdown(false);
    setShowUserMenu(false);
    setShowMore((prev) => !prev);
  }

  function toggleUserMenu() {
    setShowDropdown(false);
    setShowMore(false);
    setShowUserMenu((prev) => !prev);
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
    });
  }

  // Змінено: раніше помилка виходу не оброблялась. signOut повертає помилку
  // (а не кидає виняток), напр. при відсутності мережі, і тоді сесія лишалась
  // активною без жодного повідомлення. Тепер помилку логуємо й виходимо хоча б
  // у цьому браузері (scope: "local" не потребує запиту до сервера).
  async function handleLogout() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err) {
      logError("Header.handleLogout", err);
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch (localErr) {
        logError("Header.handleLogout.local", localErr);
      }
    } finally {
      setShowUserMenu(false);
      setMenuOpen(false);
      // Додано (крок 2): щоб вікно не відкрилось саме після нового входу
      setShowSettings(false);
    }
  }

  const closeMenu = () => setMenuOpen(false);

  // Показуємо 3 останніх в дропдауні (найновіші спочатку)
  const recent = [...CHANGELOG].reverse().slice(0, 3);
  const recentLatestId = recent[0]?.id;

  // Ініціал для аватара (перша літера email користувача)
  const userInitial = session?.user.email?.[0]?.toUpperCase() ?? "?";
  // Додано: посилання на фото кабінету; без фото лишається літера
  const avatarUrl = useAvatarUrl(session?.user.user_metadata?.avatar_path);
  // Додано: підпис у мобільному меню — відображуване ім'я з налаштувань
  // кабінету (як у реєстрі), а якщо його не задано — email
  const userLabel =
    session?.user.user_metadata?.display_name || session?.user.email;
  // Додано: кількість нових повідомлень чату (0, якщо не залогінений)
  const chatUnread = useChatUnread(session);

  return (
    <>
      <header className="header">
        <NavLink to="/" className="header-logo" onClick={closeMenu}>
          <span>🇺🇦</span>
          <span>Кролівництво від А до Я</span>
        </NavLink>

        {/* ДЕСКТОП nav */}
        <nav className="header-nav header-nav--desktop">
          {/* Головні пункти — завжди видимі */}
          <NavLink to="/subscription">Підписка</NavLink>
          <NavLink to="/partnership">Партнерство</NavLink>
          <NavLink to="/nps-survey">Оцінка</NavLink>

          {/* "Ще" — решта пунктів, сховані за замовчуванням */}
          <div className="header-more" ref={moreRef}>
            <button
              className="header-more-trigger"
              onClick={toggleMore}
              aria-expanded={showMore}
            >
              Ще
              {/* Додано: крапка на "Ще", бо пункт "Чат" схований у цьому меню */}
              <ChatUnreadBadge count={chatUnread} variant="dot" />
              <ChevronDown
                size={14}
                strokeWidth={2.5}
                className={`header-more-chevron ${showMore ? "header-more-chevron--open" : ""}`}
              />
            </button>

            {showMore && (
              <div className="header-more-dropdown">
                <NavLink to="/market" onClick={() => setShowMore(false)}>
                  <Store size={16} />
                  Ярмарок
                </NavLink>
                {/* пункт «Подарунковий сертифікат» у «Ще» */}
                <NavLink
                  to="/gift-certificate"
                  onClick={() => setShowMore(false)}
                >
                  <Gift size={16} />
                  Подарунковий сертифікат
                </NavLink>
                <NavLink to="/community" onClick={() => setShowMore(false)}>
                  <Users size={16} />
                  Спільноти
                </NavLink>
                {/* Зміна 2026-11-29: пункт «Дружні платформи» під «Спільнотами» */}
                <NavLink to="/platforms" onClick={() => setShowMore(false)}>
                  <Link2 size={16} />
                  Дружні платформи
                </NavLink>
                <NavLink to="/reviews" onClick={() => setShowMore(false)}>
                  <Star size={16} />
                  Відгуки
                </NavLink>
                {/* Додано: пункт "Візитка" в дропдаун "Ще" */}
                <NavLink to="/vizytka" onClick={() => setShowMore(false)}>
                  <Image size={16} />
                  Візитка
                </NavLink>
                {/* Додано: пункт "Як працює облік" в дропдаун "Ще" (доступний гостю) */}
                <NavLink
                  to="/how-accounting-works"
                  onClick={() => setShowMore(false)}
                >
                  <Workflow size={16} />
                  Як працює облік
                </NavLink>
                {/* Додано: пункт "Чат" у дропдауні "Ще", тільки для залогінених */}
                {session && (
                  <NavLink to="/chat" onClick={() => setShowMore(false)}>
                    <MessagesSquare size={16} />
                    Чат
                    <ChatUnreadBadge count={chatUnread} />
                  </NavLink>
                )}
              </div>
            )}
          </div>

          {/* Оновлення — іконка-дзвіночок, не займає горизонтального місця */}
          <div className="changelog-menu" ref={dropdownRef}>
            <button
              className="changelog-icon-trigger"
              onClick={toggleDropdown}
              aria-label="Оновлення"
              aria-expanded={showDropdown}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="changelog-dot" aria-hidden="true" />
              )}
            </button>

            {showDropdown && (
              <div className="changelog-dropdown">
                <div className="changelog-dropdown-items">
                  {recent.map((entry) => (
                    <div key={entry.id} className="changelog-item">
                      {(entry.id === recentLatestId ||
                        entry.isSubscription) && (
                        <div className="changelog-item-badges">
                          {entry.id === recentLatestId && (
                            <span className="changelog-card-badge">НОВЕ</span>
                          )}
                          {entry.isSubscription && (
                            <NavLink
                              to="/subscription"
                              className="badge-subscription"
                              onClick={() => setShowDropdown(false)}
                            >
                              <Crown size={12} strokeWidth={2.5} />
                              Підписка
                            </NavLink>
                          )}
                        </div>
                      )}
                      <span className="changelog-item-title">
                        {entry.title}
                      </span>
                      {entry.description && (
                        <span className="changelog-item-desc">
                          {entry.description}
                        </span>
                      )}
                      <span className="changelog-item-date">
                        {formatDate(entry.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
                <NavLink
                  to="/changelog"
                  className="changelog-all"
                  onClick={() => setShowDropdown(false)}
                >
                  Всі оновлення →
                </NavLink>
              </div>
            )}
          </div>

          <ThemeToggle />
          <FontSizeToggle />

          {/* Акцентна пігулка: "Увійти" для гостя, "Мої кролики" після входу */}
          {session ? (
            <NavLink to="/registry" className="header-accent-pill">
              <Rabbit size={14} strokeWidth={2.5} />
              Мої кролики
            </NavLink>
          ) : (
            <NavLink to="/auth" className="header-accent-pill">
              <LogIn size={14} strokeWidth={2.5} />
              Увійти
            </NavLink>
          )}

          {/* Аватар — тільки для залогінених, дає доступ до Адмін/Вийти */}
          {session && (
            <div className="header-user" ref={userMenuRef}>
              <button
                className="header-avatar"
                onClick={toggleUserMenu}
                aria-label="Меню користувача"
                aria-expanded={showUserMenu}
              >
                {/* Змінено: замість літери показуємо фото, якщо воно є */}
                {avatarUrl ? (
                  <img className="header-avatar-img" src={avatarUrl} alt="" />
                ) : (
                  userInitial
                )}
              </button>

              {showUserMenu && (
                <div className="header-user-dropdown">
                  {/* Додано: налаштування кабінету перенесено з
                      сторінки реєстру сюди */}
                  <button
                    className="header-user-dropdown-item"
                    onClick={() => {
                      setShowUserMenu(false);
                      setShowSettings(true);
                    }}
                  >
                    <Settings size={16} />
                    {/* Змінено: було "Налаштування" */}
                    Кабінет
                  </button>
                  {isAdmin && (
                    <NavLink to="/admin" onClick={() => setShowUserMenu(false)}>
                      <ShieldCheck size={16} />
                      Адмін
                    </NavLink>
                  )}
                  <button
                    className="header-user-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    Вийти
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* МОБІЛЬНИЙ рядок праворуч */}
        <div className="header-mobile-right">
          <ThemeToggle />
          <FontSizeToggle />
          <button
            className="burger-btn"
            onClick={() => {
              // Зміна 2026-11-29: при відкритті меню розкриваємо групу, в якій
              // знаходиться поточна сторінка
              if (!menuOpen) setOpenGroup(groupOfPath(pathname));
              setMenuOpen((prev) => !prev);
            }}
            aria-label="Меню"
            aria-expanded={menuOpen}
          >
            <span
              className={`burger-icon ${menuOpen ? "burger-icon--open" : ""}`}
            >
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      {/* OVERLAY */}
      <div
        className={`drawer-overlay ${menuOpen ? "drawer-overlay--visible" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* DRAWER — без змін відносно попередньої версії, тут усі пункти видно завжди */}
      <nav
        className={`drawer ${menuOpen ? "drawer--open" : ""}`}
        aria-label="Мобільне меню"
        onTouchStart={(e) => {
          swipeStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (swipeStartX.current === null) return;
          const diff = swipeStartX.current - e.changedTouches[0].clientX;
          if (diff < -60) closeMenu();
          swipeStartX.current = null;
        }}
      >
        <div className="drawer-header">
          <span className="drawer-logo">🐇 Меню</span>
          <button
            className="drawer-close"
            onClick={closeMenu}
            aria-label="Закрити меню"
          >
            ✕
          </button>
        </div>

        {/* Додано: фото (або літера) і email користувача у мобільному меню.
            В мобільній шапці місця для аватара немає, тому він живе тут. */}
        {session && (
          <div className="drawer-user">
            <span className="drawer-user-avatar">
              {avatarUrl ? (
                <img className="drawer-user-img" src={avatarUrl} alt="" />
              ) : (
                userInitial
              )}
            </span>
            {/* Змінено: замість {session.user.email} — userLabel, тобто
                відображуване ім'я з налаштувань, а без нього email */}
            <span className="drawer-user-email">{userLabel}</span>
          </div>
        )}

        <div className="drawer-links">
          {/* «Відгуки», «Візитка», «Як працює облік» і
              «Оцінка» зібрано в акордеон «Про платформу» (доступний і гостю).
              Стоїть першою в меню, вище за «Мій профіль». */}
          <div className="drawer-group">
            <button
              className="drawer-group-trigger"
              onClick={() => toggleGroup("about")}
              aria-expanded={openGroup === "about"}
              aria-controls="drawer-group-about"
            >
              <Info size={18} />
              Про платформу
              <ChevronDown
                size={16}
                className={`drawer-group-chevron ${openGroup === "about" ? "drawer-group-chevron--open" : ""}`}
              />
            </button>
            <div
              id="drawer-group-about"
              className={`drawer-group-panel ${openGroup === "about" ? "drawer-group-panel--open" : ""}`}
              inert={openGroup !== "about"}
            >
              <div className="drawer-group-inner">
                <NavLink to="/reviews" onClick={closeMenu}>
                  <Star size={18} />
                  Відгуки
                </NavLink>
                <NavLink to="/vizytka" onClick={closeMenu}>
                  <Image size={18} />
                  Візитка
                </NavLink>
                <NavLink to="/how-accounting-works" onClick={closeMenu}>
                  <Workflow size={18} />
                  Як працює облік
                </NavLink>
                <NavLink to="/nps-survey" onClick={closeMenu}>
                  <MessageSquareHeart size={18} />
                  Оцінка
                </NavLink>
              </div>
            </div>
          </div>

          {/* Зміна 2026-11-29: пункти «Кабінет», «Мої кролики», «Чат» і «Адмін»
              зібрано в акордеон «Мій профіль» (тільки для залогінених). Раніше
              вони йшли окремими рядками, у цьому ж файлі й з тими самими
              умовами показу (session, isAdmin). Нічого не видалено. */}
          {session && (
            <div className="drawer-group">
              <button
                className="drawer-group-trigger"
                onClick={() => toggleGroup("profile")}
                aria-expanded={openGroup === "profile"}
                aria-controls="drawer-group-profile"
              >
                <CircleUser size={18} />
                Мій профіль
                {openGroup !== "profile" && (
                  <ChatUnreadBadge count={chatUnread} variant="dot" />
                )}
                <ChevronDown
                  size={16}
                  className={`drawer-group-chevron ${openGroup === "profile" ? "drawer-group-chevron--open" : ""}`}
                />
              </button>
              <div
                id="drawer-group-profile"
                className={`drawer-group-panel ${openGroup === "profile" ? "drawer-group-panel--open" : ""}`}
                inert={openGroup !== "profile"}
              >
                <div className="drawer-group-inner">
                  <button
                    className="drawer-settings"
                    onClick={() => {
                      closeMenu();
                      setShowSettings(true);
                    }}
                  >
                    <Settings size={18} />
                    Кабінет
                  </button>
                  <NavLink to="/registry" onClick={closeMenu}>
                    <Rabbit size={18} />
                    Мої кролики
                  </NavLink>
                  <NavLink to="/chat" onClick={closeMenu}>
                    <MessagesSquare size={18} />
                    Чат
                    <ChatUnreadBadge count={chatUnread} />
                  </NavLink>
                  {isAdmin && (
                    <NavLink to="/admin" onClick={closeMenu}>
                      <ShieldCheck size={18} />
                      Адмін
                    </NavLink>
                  )}
                </div>
              </div>
            </div>
          )}

          <NavLink to="/market" onClick={closeMenu}>
            <Store size={18} />
            Ярмарок
          </NavLink>
          <NavLink to="/community" onClick={closeMenu}>
            <Users size={18} />
            Спільноти
          </NavLink>
          <NavLink to="/partnership" onClick={closeMenu}>
            <Handshake size={18} />
            Партнерство
          </NavLink>
          {/* Зміна 2026-11-29: додано «Дружні платформи» під «Партнерством» */}
          <NavLink to="/platforms" onClick={closeMenu}>
            <Link2 size={18} />
            Дружні платформи
          </NavLink>

          <NavLink
            to="/changelog"
            onClick={() => {
              markChangelogSeen();
              closeMenu();
            }}
          >
            <Bell size={18} />
            Оновлення
            {unreadCount > 0 && (
              <span className="changelog-badge">{unreadCount}</span>
            )}
          </NavLink>
          <NavLink to="/subscription" onClick={closeMenu}>
            <CreditCard size={18} />
            Підписка
          </NavLink>
          {/* пункт «Подарунковий сертифікат» під «Підпискою» */}
          <NavLink to="/gift-certificate" onClick={closeMenu}>
            <Gift size={18} />
            Подарунковий сертифікат
          </NavLink>
          {session ? (
            <button className="drawer-logout" onClick={handleLogout}>
              <LogOut size={18} />
              Вийти
            </button>
          ) : (
            <NavLink to="/auth" onClick={closeMenu}>
              <LogIn size={18} />
              Увійти
            </NavLink>
          )}
        </div>
      </nav>

      {/* Додано: вікно налаштувань. Монтується лише коли відкрите,
          щоб на кожній сторінці не робити зайвий запит посилання на аватар
          (useAvatarUrl усередині вікна). Стан береться зі свіжої сесії при
          кожному відкритті. key — на випадок входу іншого користувача. */}
      {session && showSettings && (
        <SettingsModal
          key={session.user.id}
          open={showSettings}
          session={session}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
};

export default Header;
