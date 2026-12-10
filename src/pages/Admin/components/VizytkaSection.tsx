// Змінено: емодзі в заголовку замінено на іконку lucide-react
import { Image } from "lucide-react";
interface Props {
  downloads: number | null;
}

export function VizytkaSection({ downloads }: Props) {
  return (
    <div className="admin-section">
      <h2>
        <Image size={18} className="admin-title-icon" aria-hidden="true" />
        Візитка
      </h2>
      <div className="stats-codes-row">
        <div className="stats-code-badge total">
          Завантажено разів: <strong>{downloads ?? "…"}</strong>
        </div>
      </div>
    </div>
  );
}
