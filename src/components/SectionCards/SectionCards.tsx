import { useEffect, useState } from "react";
// Змінено: було { Link, useNavigate }; useNavigate потрібен лише пошуку
import { Link } from "react-router-dom";
import "./SectionCards.css";
import { groups } from "../../data/sectionCards";
// Додано: векторні іконки груп
import GroupIcon from "../GroupIcon/GroupIcon";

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

const SectionCards = () => {
  // Перенесено в SiteSearch.tsx: стан query, results, searched і обробники пошуку
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const base = Object.fromEntries(
      groups.map((g, i) => [g.groupTitle, i === 0]),
    );
    const hashTitle = getGroupTitleFromHash();
    if (hashTitle) base[hashTitle] = true;
    return base;
  });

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

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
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
              <div className="sc-stat-lbl">розділів</div>
            </div>
          </div>
          <div className="sc-stat-seg">
            <div className="sc-stat-icon" style={{ background: "#e1f5ee" }}>
              📄
            </div>
            <div>
              <div className="sc-stat-num">{topicCards.length}</div>
              <div className="sc-stat-lbl">тем</div>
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

      <h2 className="section-cards-title">Розділи довідника кролівництва</h2>

      {/* ГРУПИ З АКОРДЕОНОМ */}
      {groups.map((group) => {
        const isOpen = openGroups[group.groupTitle];
        return (
          <div
            key={group.groupTitle}
            id={groupAnchorId(group.groupTitle)}
            className="section-group"
          >
            <button
              className={`section-group-header section-group-header--btn${isOpen ? " section-group-header--open" : ""}`}
              onClick={() => toggleGroup(group.groupTitle)}
              aria-expanded={isOpen}
            >
              <span className="section-group-icon">
                {/* Замінено: було {group.groupIcon} (емодзі), тепер векторна іконка */}
                <GroupIcon title={group.groupTitle} fallback={group.groupIcon} />
              </span>
              <span className="section-group-title-wrap">
                <span className="section-group-title">{group.groupTitle}</span>
                {!isOpen && (
                  <span className="section-group-preview">
                    {group.cards.map((c) => c.title).join(" · ")}
                  </span>
                )}
              </span>
              <span className="section-group-chevron">
                {isOpen ? "▲" : "▼"}
              </span>
            </button>

            {isOpen && (
              <div className="section-cards-grid">
                {group.cards.map((card) =>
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
            )}
          </div>
        );
      })}
    </section>
  );
};

export default SectionCards;
