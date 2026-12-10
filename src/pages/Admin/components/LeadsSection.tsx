// Змінено: емодзі в заголовку замінено на іконку lucide-react
import { Mail } from "lucide-react";
import { AccordionSection } from "./AccordionSection/AccordionSection";
import type { LeadRow } from "../types";

interface Props {
  leads: LeadRow[];
}

export function LeadsSection({ leads }: Props) {
  return (
    // Змінено: замість <div className="admin-section"> з <h2> — акордеон; заголовок і лічильник ті самі
    <AccordionSection
      title={
        <>
          <Mail size={18} className="admin-title-icon" aria-hidden="true" />
          Ліди (лід-магніт) <span className="admin-count">{leads.length}</span>
        </>
      }
    >
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Email</th>
              <th>Джерело</th>
              <th>Дата</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", opacity: 0.5 }}>
                  Ще немає лідів
                </td>
              </tr>
            ) : (
              leads.map((lead, i) => (
                <tr key={lead.id}>
                  <td>{i + 1}</td>
                  <td>{lead.email}</td>
                  <td className="code-text">{lead.source}</td>
                  <td>
                    {new Date(lead.created_at).toLocaleDateString("uk-UA")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AccordionSection>
  );
}
