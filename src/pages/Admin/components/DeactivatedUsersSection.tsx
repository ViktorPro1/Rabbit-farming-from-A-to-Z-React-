// Змінено: емодзі в заголовку замінено на іконку lucide-react
import { Lock } from "lucide-react";
import { AccordionSection } from "./AccordionSection/AccordionSection";
import type { DeactivatedUser } from "../types";

interface Props {
  users: DeactivatedUser[];
  onRestore: (user: DeactivatedUser) => void;
  // Додано: повне видалення користувача з усіма даними
  onPurge: (user: DeactivatedUser) => void;
}

export function DeactivatedUsersSection({ users, onRestore, onPurge }: Props) {
  if (users.length === 0) return null;

  return (
    // Змінено: замість <div className="admin-section"> з <h2> — акордеон; заголовок і лічильник ті самі
    <AccordionSection
      title={
        <>
          <Lock size={18} className="admin-title-icon" aria-hidden="true" />
          Деактивовані користувачі{" "}
          <span className="admin-count">{users.length}</span>
        </>
      }
    >
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr key={user.id}>
                <td>{i + 1}</td>
                <td>{user.email}</td>
                <td>
                  {/* Змінено: кнопки в спільному контейнері замість marginLeft,
                      щоб на телефоні стояли рівно одна під одною */}
                  <div className="admin-row-actions">
                    <button
                      className="admin-btn-add"
                      onClick={() => onRestore(user)}
                    >
                      Відновити
                    </button>
                    {/* Додано: видалення назавжди */}
                    <button
                      className="admin-btn-delete"
                      onClick={() => onPurge(user)}
                    >
                      Видалити
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AccordionSection>
  );
}
