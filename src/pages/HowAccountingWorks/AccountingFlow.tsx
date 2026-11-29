import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import {
  type FlowEdge,
  type NodeGroup,
  FLOW_EDGES,
  FLOW_HEIGHT,
  FLOW_NODES,
  FLOW_WIDTH,
  GROUP_COLORS,
} from "./flowData";
import "./AccountingFlow.css";

// Додано (крок 2): схема «Як працює облік».
// Змінено (крок 6): початковий вигляд (список або схема) вибирається при
// створенні стану, без ефекту (так вимагає правило eslint set-state-in-effect).
// Змінено (крок 5): на вузьких екранах (до 900px) за замовчуванням показано
// не широку схему, а список розділів по групах. Натискаєш розділ і одразу
// під ним бачиш опис та кнопки переходу до пов'язаних розділів. Широку схему
// можна увімкнути кнопкою «Схема» і гортати вбік.
// Змінено (крок 4): розділи «живі». Наведення або клік (на телефоні дотик)
// підсвічує розділ і всі його стрілки, решта тьмяніє, а під схемою з'являється
// опис простими словами. Розділи доступні й з клавіатури.
// Змінено (крок 3): по стрілках рухаються крапки (дані «течуть» від одного
// розділу до іншого). Є кнопка паузи, повага до системної вимоги «менше
// руху» та автопауза, коли схема поза екраном.
// Уся схема малюється одним SVG із фіксованою системою координат (viewBox),
// тому вона сама масштабується під ширину екрана. Дані (картки і шляхи
// стрілок) лежать у flowData.ts. Підсвічування додається на наступному кроці.

// Кольори стрілок беремо з даних, для кожного кольору потрібен свій
// «наконечник» (marker).
const EDGE_COLORS = Array.from(new Set(FLOW_EDGES.map((e) => e.color)));
const markerId = (color: string) => `flow-arrow-${EDGE_COLORS.indexOf(color)}`;

// Швидкість руху крапок: одиниць схеми за секунду. Довші стрілки мають
// довшу тривалість, тож усі крапки рухаються з однаковою швидкістю.
const DOT_SPEED = 85;
// Стрілки довші за цей поріг отримують дві крапки, щоб рух не був рідким
const LONG_EDGE = 700;

// Тривалість одного проходу крапки по стрілці, секунд
const dotDuration = (length: number) =>
  Math.min(18, Math.max(2.2, length / DOT_SPEED));

// Назва розділу для людей: рядки картки, склеєні в одну
const NODE_TITLE: Record<string, string> = Object.fromEntries(
  FLOW_NODES.map((n) => [n.id, n.lines.join(" ")]),
);

// Стрілка торкається розділу, якщо починається або закінчується в ньому
const touches = (e: FlowEdge, id: string) => e.from === id || e.to === id;

const pathId = (edgeId: string) => `flow-path-${edgeId}`;

// Групи розділів у порядку показу: і для легенди, і для мобільного списку
const GROUPS: { group: NodeGroup; label: string }[] = [
  { group: "animals", label: "Поголів’я" },
  { group: "breed", label: "Розведення" },
  { group: "grow", label: "Ріст і вихід" },
  { group: "action", label: "Дії у відгодівлі" },
  { group: "health", label: "Здоров’я" },
  { group: "money", label: "Гроші і корми" },
  { group: "service", label: "Сервіс" },
  { group: "summary", label: "Підсумки" },
];

// Ширина, до якої вмикається мобільний вигляд (збігається з приміткою на сторінці)
const MOBILE_QUERY = "(max-width: 900px)";

// Список зв'язків однієї групи: кожен рядок це опис простими словами
const InfoGroup = ({ title, edges }: { title: string; edges: FlowEdge[] }) => (
  <div className="flow-info-group">
    <h4 className="flow-info-sub">{title}</h4>
    <ul>
      {edges.map((e) => (
        <li key={e.id}>{e.phrase}</li>
      ))}
    </ul>
  </div>
);

const AccountingFlow = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  // Користувач просив менше руху в системі: тоді анімація стартує зупиненою
  // Перевірка typeof window потрібна, щоб код не ламався під час пререндеру
  const [playing, setPlaying] = useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Чи видно схему на екрані зараз
  const [visible, setVisible] = useState(true);
  // Вигляд: широка схема або список. На вузькому екрані стартуємо зі списку.
  // Значення визначаємо одразу при створенні стану (а не в ефекті), бо проєкт
  // малюється через createRoot без гідрації, тож розбіжності з сервером немає.
  // Перевірка typeof window лишається для безпеки під час пререндеру.
  const [view, setView] = useState<"scheme" | "list">(() =>
    typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches
      ? "list"
      : "scheme",
  );
  // Розділ, закріплений кліком, і розділ під курсором або в фокусі
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // Курсор має перевагу над закріпленим розділом
  const active = hovered ?? selected;

  // Що саме підсвічувати: пов'язані стрілки і розділи на їхніх кінцях
  const { litEdges, litNodes } = useMemo(() => {
    const edges = new Set<string>();
    const nodes = new Set<string>();
    if (active) {
      nodes.add(active);
      for (const e of FLOW_EDGES) {
        if (touches(e, active)) {
          edges.add(e.id);
          nodes.add(e.from);
          nodes.add(e.to);
        }
      }
    }
    return { litEdges: edges, litNodes: nodes };
  }, [active]);

  // Опис вибраного розділу, розкладений по групах
  const info = useMemo(() => {
    if (!active) return null;
    const mine = FLOW_EDGES.filter((e) => touches(e, active));
    const op = mine.filter((e) => !e.summary);
    const sum = mine.filter((e) => e.summary);
    return {
      title: NODE_TITLE[active],
      // Обмін в обидва боки
      both: op.filter((e) => e.both),
      // Дані приходять у цей розділ
      incoming: op.filter((e) => !e.both && e.to === active),
      // Дані йдуть з цього розділу
      outgoing: op.filter((e) => !e.both && e.from === active),
      // Підсумкові розділи, куди потрапляють дані цього розділу
      toSummary: sum
        .filter((e) => e.from === active)
        .map((e) => NODE_TITLE[e.to]),
      // Якщо це сам підсумковий розділ: звідки він збирає дані
      fromSources: sum
        .filter((e) => e.to === active)
        .map((e) => NODE_TITLE[e.from]),
    };
  }, [active]);

  // Escape знімає закріплений вибір
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Стежимо, чи схема на екрані, щоб не витрачати ресурси, коли її не видно
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
    // Схема з'являється й зникає при перемиканні вигляду, тож стежимо наново
  }, [view]);

  // Усі крапки керуються одним годинником SVG: ставимо його на паузу або пускаємо
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    if (playing && visible) el.unpauseAnimations();
    else el.pauseAnimations();
  }, [playing, visible, view]);

  // Панель опису вибраного розділу. aria-live, щоб екранні читачі озвучували
  // зміну. withChips: у списку додаємо кнопки переходу до пов'язаних розділів.
  const renderInfo = (withChips: boolean) => {
    const related = Array.from(litNodes).filter((id) => id !== active);
    return (
      <div className="flow-info" aria-live="polite">
        {info ? (
          <>
            <h3 className="flow-info-title">{info.title}</h3>
            {info.both.length > 0 && (
              <InfoGroup title="Обмін в обидва боки" edges={info.both} />
            )}
            {info.incoming.length > 0 && (
              <InfoGroup title="Звідки приходять дані" edges={info.incoming} />
            )}
            {info.outgoing.length > 0 && (
              <InfoGroup title="Куди передаються дані" edges={info.outgoing} />
            )}
            {info.toSummary.length > 0 && (
              <p className="flow-info-line">
                <strong>Дані потрапляють у підсумки:</strong>{" "}
                {info.toSummary.join(", ")}.
              </p>
            )}
            {info.fromSources.length > 0 && (
              <p className="flow-info-line">
                <strong>Збирає дані з розділів:</strong>{" "}
                {info.fromSources.join(", ")}.
              </p>
            )}
            {withChips && related.length > 0 && (
              <div className="flow-info-group">
                <h4 className="flow-info-sub">Пов’язані розділи</h4>
                <div className="flow-chips">
                  {related.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className="flow-chip"
                      onClick={() => setSelected(id)}
                    >
                      {NODE_TITLE[id]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="flow-info-empty">
            Наведіть курсор на розділ або натисніть на нього, і схема покаже, що
            з чим пов’язано.
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flow">
      <div className="flow-toolbar">
        {/* Перемикач вигляду видно лише на вузьких екранах (див. CSS) */}
        <div className="flow-view-switch" role="group" aria-label="Вигляд">
          <button
            type="button"
            className="flow-view-btn"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            Список
          </button>
          <button
            type="button"
            className="flow-view-btn"
            aria-pressed={view === "scheme"}
            onClick={() => setView("scheme")}
          >
            Схема
          </button>
        </div>
        {view === "scheme" && (
          <button
            type="button"
            className="flow-motion-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
          >
            {playing ? (
              <Pause size={16} aria-hidden="true" />
            ) : (
              <Play size={16} aria-hidden="true" />
            )}
            {playing ? "Зупинити рух" : "Запустити рух"}
          </button>
        )}
      </div>
      {view === "scheme" && (
        <>
          {/* Обгортка з прокруткою: на вузьких екранах схему можна гортати вбік */}
          <div className="flow-scroll">
            <svg
              ref={svgRef}
              className="flow-svg"
              viewBox={`0 0 ${FLOW_WIDTH} ${FLOW_HEIGHT}`}
              role="group"
              aria-label="Схема руху даних між розділами особистого кабінету кролівника. Оберіть розділ, щоб побачити його зв’язки."
              // Клік по порожньому місцю знімає закріплений вибір
              onClick={() => setSelected(null)}
            >
              <defs>
                {EDGE_COLORS.map((color) => (
                  <marker
                    key={color}
                    id={markerId(color)}
                    markerWidth="11"
                    markerHeight="11"
                    refX="10"
                    refY="5.5"
                    orient="auto-start-reverse"
                    markerUnits="userSpaceOnUse"
                  >
                    <path d="M0 0 L11 5.5 L0 11 z" fill={color} />
                  </marker>
                ))}
              </defs>

              {/* Стрілки під картками */}
              <g className="flow-edges">
                {FLOW_EDGES.map((e) => (
                  <path
                    key={e.id}
                    id={pathId(e.id)}
                    d={e.d}
                    className={`flow-edge ${e.summary ? "flow-edge--summary" : ""} ${
                      active ? (litEdges.has(e.id) ? "is-lit" : "is-dim") : ""
                    }`}
                    stroke={e.color}
                    strokeDasharray={e.dashed ? "7 6" : undefined}
                    markerEnd={`url(#${markerId(e.color)})`}
                    markerStart={
                      e.both ? `url(#${markerId(e.color)})` : undefined
                    }
                  />
                ))}
              </g>

              {/* Крапки, що рухаються по стрілках. Лежать під картками, тому
              «вилітають» з одного розділу і «залітають» в інший. */}
              <g className="flow-dots" aria-hidden="true">
                {FLOW_EDGES.flatMap((e, i) => {
                  const dur = dotDuration(e.length);
                  const count = e.length > LONG_EDGE ? 2 : 1;
                  // Зсув старту, щоб крапки різних стрілок не йшли строєм
                  const shift = (i * 0.61) % dur;
                  const dots = [];
                  for (let k = 0; k < count; k++) {
                    const begin = -((shift + (k * dur) / count) % dur);
                    dots.push({ key: `${e.id}-f${k}`, begin, back: false });
                  }
                  // Подвійна стрілка: ще одна крапка їде у зворотний бік
                  if (e.both) {
                    dots.push({
                      key: `${e.id}-b`,
                      begin: -((shift + dur / 2) % dur),
                      back: true,
                    });
                  }
                  return dots.map((dot) => (
                    <circle
                      key={dot.key}
                      r={4.5}
                      fill={e.color}
                      className={`flow-dot ${
                        active ? (litEdges.has(e.id) ? "is-lit" : "is-dim") : ""
                      }`}
                    >
                      <animateMotion
                        dur={`${dur.toFixed(2)}s`}
                        begin={`${dot.begin.toFixed(2)}s`}
                        repeatCount="indefinite"
                        calcMode="linear"
                        keyPoints={dot.back ? "1;0" : "0;1"}
                        keyTimes="0;1"
                      >
                        <mpath href={`#${pathId(e.id)}`} />
                      </animateMotion>
                    </circle>
                  ));
                })}
              </g>

              {/* Картки розділів */}
              <g className="flow-nodes">
                {FLOW_NODES.map((n) => {
                  const color = GROUP_COLORS[n.group];
                  const isTall = n.rows !== undefined || n.h > 100;
                  return (
                    <g
                      key={n.id}
                      className={`flow-node ${
                        active ? (litNodes.has(n.id) ? "is-lit" : "is-dim") : ""
                      } ${active === n.id ? "is-active" : ""}`}
                      role="button"
                      tabIndex={0}
                      aria-pressed={selected === n.id}
                      aria-label={NODE_TITLE[n.id]}
                      onMouseEnter={() => setHovered(n.id)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(n.id)}
                      onBlur={() => setHovered(null)}
                      onClick={(ev) => {
                        // Не даємо кліку дійти до SVG, інакше вибір одразу знімається
                        ev.stopPropagation();
                        setSelected((cur) => (cur === n.id ? null : n.id));
                      }}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter" || ev.key === " ") {
                          ev.preventDefault();
                          setSelected((cur) => (cur === n.id ? null : n.id));
                        }
                      }}
                    >
                      <rect
                        x={n.x}
                        y={n.y}
                        width={n.w}
                        height={n.h}
                        rx={12}
                        className="flow-node-box"
                        stroke={color}
                      />
                      {isTall ? (
                        <text
                          x={n.x + n.w / 2}
                          y={n.y + 30}
                          textAnchor="middle"
                          className="flow-node-title"
                        >
                          {n.lines[0]}
                        </text>
                      ) : (
                        n.lines.map((line, i) => (
                          <text
                            key={line}
                            x={n.x + n.w / 2}
                            y={
                              n.y +
                              n.h / 2 +
                              (n.lines.length === 1 ? 7 : -3 + i * 22)
                            }
                            textAnchor="middle"
                            className="flow-node-title"
                          >
                            {line}
                          </text>
                        ))
                      )}
                      {/* Підписи входів у підсумкових картках */}
                      {n.rows?.map((r) => (
                        <text
                          key={r.y + r.label}
                          x={n.x + 14}
                          y={n.y + r.y + 5}
                          className="flow-node-row"
                        >
                          {r.label}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {renderInfo(false)}
        </>
      )}

      {view === "list" && (
        <div className="flow-list">
          {GROUPS.map(({ group, label }) => {
            const nodes = FLOW_NODES.filter((n) => n.group === group);
            // Опис показуємо одразу під групою, де вибрано розділ
            const hasActive = nodes.some((n) => n.id === active);
            return (
              <section key={group} className="flow-list-group">
                <h3
                  className="flow-list-title"
                  style={{ borderColor: GROUP_COLORS[group] }}
                >
                  {label}
                </h3>
                <div className="flow-list-items">
                  {nodes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className={`flow-list-item ${
                        active === n.id ? "is-active" : ""
                      }`}
                      style={{ borderColor: GROUP_COLORS[group] }}
                      aria-pressed={selected === n.id}
                      onClick={() =>
                        setSelected((cur) => (cur === n.id ? null : n.id))
                      }
                    >
                      {NODE_TITLE[n.id]}
                    </button>
                  ))}
                </div>
                {hasActive && renderInfo(true)}
              </section>
            );
          })}
          {!active && (
            <p className="flow-info-empty">
              Натисніть на розділ, щоб побачити, що з чим пов’язано.
            </p>
          )}
        </div>
      )}

      <ul className="flow-legend" aria-label="Умовні позначення">
        {GROUPS.map((item) => (
          <li key={item.label}>
            <span
              className="flow-legend-dot"
              style={{ borderColor: GROUP_COLORS[item.group] }}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
      </ul>
      {view === "scheme" && (
        <p className="flow-legend-hint">
          Стрілка показує, куди передаються дані. Стрілка з двох боків означає
          обмін в обидва боки, а в Календарі ще й перехід: клік по події
          відкриває потрібний розділ. Пунктир означає зв’язок через кнопку в
          меню. Щоб побачити зв’язки одного розділу, наведіть на нього курсор
          або натисніть.
        </p>
      )}
    </div>
  );
};

export default AccountingFlow;
