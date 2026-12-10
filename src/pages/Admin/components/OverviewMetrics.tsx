// Додано: картки ключових цифр на вкладці «Огляд» адмінки.
import { Activity, Mail, Ticket, Users } from "lucide-react";
import type { BackendStats } from "../types";

interface Props {
  online: number;
  users: number;
  leads: number;
  stats: BackendStats | null;
}

export function OverviewMetrics({ online, users, leads, stats }: Props) {
  const freeCodes = stats ? `${stats.freeCodes} з ${stats.totalCodes}` : "—";
  const items = [
    { label: "Зараз онлайн", value: String(online), Icon: Activity },
    { label: "Користувачі", value: String(users), Icon: Users },
    { label: "Ліди", value: String(leads), Icon: Mail },
    { label: "Вільні коди", value: freeCodes, Icon: Ticket },
  ];

  return (
    <div className="admin-metrics">
      {items.map(({ label, value, Icon }) => (
        <div key={label} className="admin-metric">
          <span className="admin-metric-icon">
            <Icon size={18} aria-hidden="true" />
          </span>
          <span className="admin-metric-label">{label}</span>
          <strong className="admin-metric-value">{value}</strong>
        </div>
      ))}
    </div>
  );
}
