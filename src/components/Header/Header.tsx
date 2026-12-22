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
// Видалено: спливаюче вікно кабінету замінено сторінкою /cabinet.
// Було: import SettingsModal from "../SettingsModal/SettingsModal";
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
  Search,
  Settings,
  Workflow,
  // Зміна 2026-11-29: іконки для нового пункту і груп-акордеонів у drawer
  Link2,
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
  // Замінено: тут був стан акордеонів drawer (groupOfPath, openGroup, toggleGroup).
  // Меню стало повноекранним з картками, акордеони більше не потрібні.
  const { pathname } = useLocation();
  // Видалено: стан спливаючого вікна налаштувань (тепер сторінка /cabinet).
  // Було: const [showSettings, setShowSettings] = useState(false);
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

  // Додано: нижня панель телефона відкриває/закриває це меню подією toggle-mobile-menu
  useEffect(() => {
    const toggle = () => setMenuOpen((prev) => !prev);
    window.addEventListener("toggle-mobile-menu", toggle);
    return () => window.removeEventListener("toggle-mobile-menu", toggle);
  }, []);

  // Додано: клас на body, щоб кнопка «Меню» внизу підсвічувалась, поки меню відкрите
  useEffect(() => {
    document.body.classList.toggle("mobile-menu-open", menuOpen);
    return () => document.body.classList.remove("mobile-menu-open");
  }, [menuOpen]);

  useEffect(() => {}, []);

  // Додано: меню закривається при переході на іншу сторінку
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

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
      // Видалено: скидання вікна налаштувань (вікна більше немає).
      // Було: setShowSettings(false);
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
                  {/* Змінено: було кнопка, що відкривала спливаюче вікно
                      (setShowSettings(true)). Тепер веде на сторінку /cabinet.
                      Вікно SettingsModal поки лишається в коді до остаточної
                      перевірки нової сторінки. */}
                  <NavLink to="/cabinet" onClick={() => setShowUserMenu(false)}>
                    <Settings size={16} />
                    Кабінет
                  </NavLink>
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
        {/* Замінено: був вузький зелений drawer з акордеонами. Тепер повноекранне
            світле меню, зеленою лишилась тільки верхня смужка. */}
        <div className="drawer-header">
          <span className="drawer-user-avatar drawer-user-avatar--sm">
            {session ? (
              avatarUrl ? (
                <img className="drawer-user-img" src={avatarUrl} alt="" />
              ) : (
                userInitial
              )
            ) : (
              "🐇"
            )}
          </span>
          <span className="drawer-logo drawer-user-email">
            {session ? userLabel : "Меню"}
          </span>
          <button
            className="drawer-close"
            onClick={closeMenu}
            aria-label="Закрити меню"
          >
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {/* Верх меню як у Facebook: заголовок, пошук, налаштування, картка профілю */}
          <div className="drawer-top">
            <h2 className="drawer-top-title">Меню</h2>
            <button
              type="button"
              className="drawer-top-btn"
              aria-label="Пошук по довіднику"
              onClick={() => {
                closeMenu();
                window.dispatchEvent(new Event("mobile-search"));
              }}
            >
              <Search size={22} />
            </button>
            <NavLink
              to={session ? "/cabinet" : "/auth"}
              className="drawer-top-btn"
              aria-label={session ? "Кабінет" : "Вхід"}
              onClick={closeMenu}
            >
              <Settings size={22} />
            </NavLink>
          </div>

          {session && (
            <NavLink
              to="/cabinet"
              className="drawer-profile"
              onClick={closeMenu}
            >
              <span className="drawer-user-avatar">
                {avatarUrl ? (
                  <img className="drawer-user-img" src={avatarUrl} alt="" />
                ) : (
                  userInitial
                )}
              </span>
              <span className="drawer-profile-text">
                <strong>{userLabel}</strong>
                <small>Відкрити кабінет</small>
              </span>
              <ChatUnreadBadge count={chatUnread} />
              <ChevronDown size={20} className="drawer-profile-arrow" />
            </NavLink>
          )}

          {!session && (
            <NavLink to="/auth" className="drawer-login" onClick={closeMenu}>
              <LogIn size={20} />
              Увійти або зареєструватись
            </NavLink>
          )}

          {/* Як «Ваші ярлики» у Facebook: рядок плиток, що гортається вбік */}
          <section className="drawer-block">
            <div className="drawer-section-title">Про платформу</div>
            <div className="drawer-shortcuts">
              <NavLink to="/reviews" onClick={closeMenu}>
                <Star size={22} />
                Відгуки
              </NavLink>
              <NavLink to="/vizytka" onClick={closeMenu}>
                <Image size={22} />
                Візитка
              </NavLink>
              <NavLink to="/how-accounting-works" onClick={closeMenu}>
                <Workflow size={22} />
                Як працює облік
              </NavLink>
              <NavLink to="/nps-survey" onClick={closeMenu}>
                <MessageSquareHeart size={22} />
                Оцінка
              </NavLink>
            </div>
          </section>

          {session && (
            <section className="drawer-block">
              <div className="drawer-section-title">Мій профіль</div>
              <div className="drawer-shortcuts">
                <NavLink to="/cabinet" onClick={closeMenu}>
                  <Settings size={22} />
                  Кабінет
                </NavLink>
                <NavLink to="/registry" onClick={closeMenu}>
                  <Rabbit size={22} />
                  Мої кролики
                </NavLink>
                <NavLink to="/chat" onClick={closeMenu}>
                  <MessagesSquare size={22} />
                  Чат
                  <ChatUnreadBadge count={chatUnread} />
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" onClick={closeMenu}>
                    <ShieldCheck size={22} />
                    Адмін
                  </NavLink>
                )}
              </div>
            </section>
          )}

          {/* Решта пунктів: картки по дві в ряд */}
          <div className="drawer-cards">
            <NavLink to="/market" onClick={closeMenu}>
              <Store size={24} />
              Ярмарок
            </NavLink>
            <NavLink to="/community" onClick={closeMenu}>
              <Users size={24} />
              Спільноти
            </NavLink>
            <NavLink to="/partnership" onClick={closeMenu}>
              <Handshake size={24} />
              Партнерство
            </NavLink>
            <NavLink to="/platforms" onClick={closeMenu}>
              <Link2 size={24} />
              Дружні платформи
            </NavLink>
            <NavLink
              to="/changelog"
              onClick={() => {
                markChangelogSeen();
                closeMenu();
              }}
            >
              <Bell size={24} />
              Оновлення
              {unreadCount > 0 && (
                <span className="changelog-badge">{unreadCount}</span>
              )}
            </NavLink>
            <NavLink to="/subscription" onClick={closeMenu}>
              <CreditCard size={24} />
              Підписка
            </NavLink>
            <NavLink to="/gift-certificate" onClick={closeMenu}>
              <Gift size={24} />
              Подарунковий сертифікат
            </NavLink>
          </div>

          {session && (
            <button className="drawer-logout" onClick={handleLogout}>
              <LogOut size={18} />
              Вийти
            </button>
          )}
        </div>
      </nav>

      {/* Видалено: спливаюче вікно SettingsModal (тепер сторінка /cabinet).
          Було:
          {session && showSettings && (
            <SettingsModal
              key={session.user.id}
              open={showSettings}
              session={session}
              onClose={() => setShowSettings(false)}
            />
          )} */}
    </>
  );
};

export default Header;
