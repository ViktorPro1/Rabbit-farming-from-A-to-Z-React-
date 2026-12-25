// Додано: пошук по довіднику. Код перенесено з SectionCards.tsx без зміни
// логіки, щоб поле пошуку стояло на фото в Hero.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { groups } from "../../data/sectionCards";
import "../SectionCards/SectionCards.css";

// Для пошуку лишаємо все разом, як і було
const allCards = groups.flatMap((g) => g.cards);

interface SearchResult {
  path: string;
  title: string;
  icon: string;
  desc: string;
  matchedKeywords: string[];
}

function searchCards(query: string): SearchResult[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();
  const results: SearchResult[] = [];

  for (const card of allCards) {
    const matched: string[] = [];
    const titleMatch = card.title.toLowerCase().includes(q);
    const descMatch = card.desc.toLowerCase().includes(q);
    const keywordMatches = card.keywords.filter((k) =>
      k.toLowerCase().includes(q),
    );

    if (titleMatch) matched.push(card.title);
    if (descMatch) matched.push(card.desc);
    keywordMatches.forEach((k) => matched.push(k));

    if (matched.length > 0) {
      results.push({
        path: card.path,
        title: card.title,
        icon: card.icon,
        desc: card.desc,
        matchedKeywords: [...new Set(matched)].slice(0, 4),
      });
    }
  }

  return results;
}

const SiteSearch = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (value: string) => {
    setQuery(value);
    if (value.trim().length >= 2) {
      setResults(searchCards(value));
      setSearched(true);
    } else {
      setResults([]);
      setSearched(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setSearched(false);
  };

  return (
    <>
      {/* ПОШУК */}
      <div className="sc-search-wrap">
        <div className="sc-search-box">
          <span className="sc-search-icon">🔍</span>
          <input
            className="sc-search-input"
            id="search"
            name="search"
            type="text"
            placeholder="Пошук по довіднику... (петрушка, байкокс, вакцина...)"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {query && (
            <button className="sc-search-clear" onClick={handleClear}>
              ✕
            </button>
          )}
        </div>

        {/* РЕЗУЛЬТАТИ ПОШУКУ */}
        {searched && (
          <div className="sc-search-results">
            {results.length === 0 ? (
              <div className="sc-search-empty">
                <span>😕</span>
                <p>Нічого не знайдено за запитом «{query}»</p>
                <span className="sc-search-tip">
                  Спробуй інше слово — наприклад: «морква», «вакцина», «стаз»
                </span>
              </div>
            ) : (
              <>
                <div className="sc-search-count">
                  Знайдено в {results.length}{" "}
                  {results.length === 1
                    ? "розділі"
                    : results.length < 5
                      ? "розділах"
                      : "розділах"}
                  :
                </div>
                <div className="sc-search-list">
                  {results.map((r) => (
                    <div
                      key={r.path}
                      className="sc-search-item"
                      role="link"
                      tabIndex={0}
                      onClick={() => {
                        if (r.path.startsWith("http")) {
                          window.open(r.path, "_blank", "noopener,noreferrer");
                        } else {
                          navigate(r.path);
                        }
                        handleClear();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (r.path.startsWith("http")) {
                            window.open(
                              r.path,
                              "_blank",
                              "noopener,noreferrer",
                            );
                          } else {
                            navigate(r.path);
                          }
                          handleClear();
                        }
                      }}
                    >
                      <span className="sc-search-item-icon">{r.icon}</span>
                      <div className="sc-search-item-body">
                        <strong className="sc-search-item-title">
                          {r.title}
                        </strong>
                        <span className="sc-search-item-desc">{r.desc}</span>
                        <div className="sc-search-item-keywords">
                          {r.matchedKeywords.map((k) => (
                            <span key={k} className="sc-search-keyword">
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="sc-search-arrow">→</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default SiteSearch;
