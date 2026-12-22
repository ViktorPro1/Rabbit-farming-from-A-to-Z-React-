import { useEffect, useRef, useState } from "react";
// Змінено: було { Link, useNavigate }; useNavigate потрібен лише пошуку
import { Link } from "react-router-dom";
import "./SectionCards.css";
import { groups } from "../../data/sectionCards";
// Додано: векторні іконки груп
import GroupIcon from "../GroupIcon/GroupIcon";
// Додано: плитки швидкого доступу
import HomeTiles from "../HomeTiles/HomeTiles";
import type { Session } from "@supabase/supabase-js";

// Flatten all cards for search
// Внутрішні картки (справжні розділи довідника) — це "теми"
const topicCards = groups
  .filter((g) => g.groupTitle !== "Статті")
  .flatMap((g) => g.cards);

// Зовнішні статті-лендінги
const articleCards = groups.find((g) => g.groupTitle === "Статті")?.cards ?? [];

// Перенесено: allCards, SearchResult і searchCards тепер у SiteSearch.tsx

// Стабільний id для якоря групи — має збігатись з хешем із Breadcrumbs
function groupAnchorId(groupTitle: string): string {
  return `section-${encodeURIComponent(groupTitle)}`;
}

// Читає хеш виду #section-<назва> і повертає назву групи, якщо збігається
function getGroupTitleFromHash(): string | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash.startsWith("#section-")) return null;

  const encodedTitle = hash.slice("#section-".length);
  try {
    const title = decodeURIComponent(encodedTitle);
    return groups.some((g) => g.groupTitle === title) ? title : null;
  } catch {
    return null;
  }
}

// Додано: session потрібна плитці обліку
const SectionCards = ({ session = null }: { session?: Session | null }) => {
  // Перенесено в SiteSearch.tsx: стан query, results, searched і обробники пошуку
  // Замінено: був акордеон (openGroups, кілька відкритих груп у стовпчик),
  // тепер стрічка назв і одна вибрана група під нею
  const [activeTitle, setActiveTitle] = useState<string>(
    () => getGroupTitleFromHash() ?? groups[0].groupTitle,
  );
  const stripRef = useRef<HTMLDivElement>(null);
  const activeGroup =
    groups.find((g) => g.groupTitle === activeTitle) ?? groups[0];

  // Вибрана назва стає посередині стрічки (сторінка при цьому не рухається)
  useEffect(() => {
    const strip = stripRef.current;
    const chip = document.getElementById(groupAnchorId(activeTitle));
    if (!strip || !chip) return;
    strip.scrollTo?.({
      left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [activeTitle]);

  // Стрілки для мишки на комп'ютері
  const scrollStrip = (direction: -1 | 1) => {
    const strip = stripRef.current;
    strip?.scrollBy({
      left: direction * strip.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  // Якщо прийшли з якоря #section-<назва> (клік по хлібній крихті) —
  // групу вже розгорнуто через lazy-ініціалізацію стейту вище,
  // тут лишається тільки прокрутити до неї
  useEffect(() => {
    const hashTitle = getGroupTitleFromHash();
    if (!hashTitle) return;

    requestAnimationFrame(() => {
      const el = document.getElementById(groupAnchorId(hashTitle));
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  // Замінено: було toggleGroup (згортання) та openGroup для акордеону.
  // Плитка вибирає свою групу і прокручує до стрічки
  const openGroup = (title: string) => {
    setActiveTitle(title);
    requestAnimationFrame(() => {
      document
        .getElementById("section-strip")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <section className="section-cards">
      {/* СТАТИСТИКА */}
      <div className="sc-stats">
        <div className="sc-stats-pill">
          <div className="sc-stat-seg">
            <div
              className="sc-stat-icon"
              style={{ background: "var(--green-pale)" }}
            >
              📂
            </div>
            <div>
              <div className="sc-stat-num">{groups.length}</div>
              <div className="sc-stat-lbl">розділи</div>
            </div>
          </div>
          <div className="sc-stat-seg">
            <div className="sc-stat-icon" style={{ background: "#e1f5ee" }}>
              📄
            </div>
            <div>
              <div className="sc-stat-num">{topicCards.length}</div>
              <div className="sc-stat-lbl">тема</div>
            </div>
          </div>
          <div className="sc-stat-seg">
            <div className="sc-stat-icon" style={{ background: "#fdebd3" }}>
              📰
            </div>
            <div>
              <div className="sc-stat-num">{articleCards.length}</div>
              <div className="sc-stat-lbl">статей</div>
            </div>
          </div>
        </div>
      </div>

      {/* Перенесено: пошук тепер у компоненті SiteSearch і показується в Hero */}

      {/* Додано: великі плитки швидкого доступу */}
      <HomeTiles loggedIn={!!session} onOpenGroup={openGroup} />

      <h2 className="section-cards-title">Розділи довідника кролівництва</h2>

      {/* Замінено: був список груп з акордеоном, тепер горизонтальна стрічка назв */}
      <div className="section-strip-wrap" id="section-strip">
        <button
          type="button"
          className="section-strip-arrow"
          onClick={() => scrollStrip(-1)}
          aria-label="Попередні розділи"
        >
          ‹
        </button>
        <div className="section-strip" ref={stripRef}>
          {groups.map((group) => (
            <button
              type="button"
              key={group.groupTitle}
              id={groupAnchorId(group.groupTitle)}
              className="section-chip"
              aria-pressed={group === activeGroup}
              onClick={() => setActiveTitle(group.groupTitle)}
            >
              <GroupIcon title={group.groupTitle} fallback={group.groupIcon} />
              {group.groupTitle}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="section-strip-arrow"
          onClick={() => scrollStrip(1)}
          aria-label="Наступні розділи"
        >
          ›
        </button>
      </div>

      <div className="section-group">
        <div className="section-group-header">
          <h3 className="section-group-title">{activeGroup.groupTitle}</h3>
        </div>
        <div className="section-cards-grid">
          {activeGroup.cards.map((card) =>
            card.external ? (
              <a
                href={card.path}
                key={card.path}
                className="section-card"
                target="_blank"
                rel="noopener noreferrer"
                title={card.desc}
              >
                <span className="section-card-icon">{card.icon}</span>
                <span className="section-card-title">{card.title}</span>
                <span className="section-card-desc">{card.desc}</span>
              </a>
            ) : (
              <Link
                to={card.path}
                key={card.path}
                className="section-card"
                title={card.desc}
              >
                <span className="section-card-icon">{card.icon}</span>
                <span className="section-card-title">{card.title}</span>
                <span className="section-card-desc">{card.desc}</span>
              </Link>
            ),
          )}
        </div>
      </div>
    </section>
  );
};

export default SectionCards;
