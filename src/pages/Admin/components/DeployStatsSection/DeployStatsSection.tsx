// Додано: блок адмінки «Деплої Cloudflare» (дані з /api/deploy-stats).
import { useEffect, useState } from "react";
import { RefreshCw, Rocket } from "lucide-react";
import "./DeployStatsSection.css";

interface Deploy {
  project: string;
  createdOn: string;
  environment: string;
  status: string;
  branch: string;
  message: string;
}

interface DeployStats {
  used: number;
  limit: number;
  remaining: number;
  partial: boolean;
  recent: Deploy[];
  // Додано: запити до функцій за сьогодні
  dailyRequests?: { used: number; errors: number; limit: number } | null;
  requestsError?: string;
}

interface Props {
  accessToken: string;
}

const STATUS: Record<string, { label: string; tone: string }> = {
  success: { label: "Успішно", tone: "ok" },
  failure: { label: "Помилка", tone: "bad" },
  active: { label: "Триває", tone: "wait" },
  idle: { label: "У черзі", tone: "wait" },
  canceled: { label: "Скасовано", tone: "muted" },
  skipped: { label: "Пропущено", tone: "muted" },
};

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Kyiv",
});

export function DeployStatsSection({ accessToken }: Props) {
  const [stats, setStats] = useState<DeployStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/deploy-stats", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) {
          // Додано: сервер повертає причину помилки, показуємо її адміністратору
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(res.status === 401 ? "401" : (body?.error ?? `HTTP ${res.status}`));
        }
        const data = (await res.json()) as DeployStats;
        if (typeof data.remaining !== "number") throw new Error("format");
        if (!cancelled) {
          setStats(data);
          setError("");
        }
      } catch (err) {
        console.error("[DeployStatsSection]", err);
        if (!cancelled) {
          setStats(null);
          setError(
            err instanceof Error && err.message === "401"
              ? "Немає доступу. Увійдіть в адмінку ще раз."
              : `Дані про деплої зараз недоступні. ${err instanceof Error ? err.message : ""}`,
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [accessToken, reload]);

  const left = stats ? stats.remaining / stats.limit : 0;
  const level = left <= 0.1 ? "bad" : left <= 0.3 ? "wait" : "ok";

  return (
    <div className="admin-section deploy-stats">
      <h2>
        <Rocket size={18} className="admin-title-icon" aria-hidden="true" />
        Деплої Cloudflare
        <button
          type="button"
          className="deploy-stats-refresh"
          onClick={() => {
            setLoading(true);
            setReload((n) => n + 1);
          }}
          disabled={loading}
          aria-label="Оновити дані про деплої"
        >
          <RefreshCw
            size={15}
            aria-hidden="true"
            className={loading ? "deploy-stats-spin" : undefined}
          />
        </button>
      </h2>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      {!stats && loading && <p className="deploy-stats-note">Завантаження...</p>}

      {stats && (
        <div className="deploy-stats-grid">
          <div className={`deploy-stats-gauge deploy-stats-gauge--${level}`}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle className="deploy-stats-track" cx="60" cy="60" r="52" />
              <circle
                className="deploy-stats-value"
                cx="60"
                cy="60"
                r="52"
                pathLength={100}
                strokeDasharray={`${left * 100} 100`}
              />
            </svg>
            <div className="deploy-stats-center">
              <strong>{stats.remaining}</strong>
              <span>з {stats.limit} залишилось</span>
            </div>
            <p className="deploy-stats-note">
              Використано цього місяця: {stats.used}
              {stats.partial && " (пораховано не всі)"}
            </p>
          </div>

          <ul className="deploy-stats-list">
            {stats.recent.map((d) => {
              const status = STATUS[d.status] ?? { label: d.status, tone: "muted" };
              return (
                <li key={`${d.project}-${d.createdOn}`}>
                  <span className={`deploy-stats-pill deploy-stats-pill--${status.tone}`}>
                    {status.label}
                  </span>
                  <span className="deploy-stats-message" title={d.message}>
                    {d.message.split("\n")[0] || d.project}
                  </span>
                  <span className="deploy-stats-meta">
                    {dateFormat.format(new Date(d.createdOn))}
                    {d.branch && ` · ${d.branch}`}
                    {d.environment === "preview" && " · перегляд"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Додано: запити до функцій сайту за сьогодні */}
      {stats?.dailyRequests && (
        <div className="deploy-stats-requests">
          <div className="deploy-stats-requests-head">
            <span>Запити до функцій сьогодні</span>
            <strong>
              {stats.dailyRequests.used.toLocaleString("uk-UA")} з{" "}
              {stats.dailyRequests.limit.toLocaleString("uk-UA")}
            </strong>
          </div>
          <progress
            value={stats.dailyRequests.used}
            max={stats.dailyRequests.limit}
            aria-label="Використано добового ліміту запитів"
          />
          <p className="deploy-stats-note">
            Помилок: {stats.dailyRequests.errors}. Лічильник обнуляється опівночі за UTC.
          </p>
        </div>
      )}
      {stats?.requestsError && (
        <p className="admin-error" role="alert">
          Статистика запитів недоступна. {stats.requestsError}
        </p>
      )}
    </div>
  );
}
