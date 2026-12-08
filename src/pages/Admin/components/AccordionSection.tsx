// Додано: спільна обгортка-акордеон для блоків адмінки (вигляд як у блоці
// «Подарунковий сертифікат»; сам CertificateSection не змінювався).
import { useId, useState, type ReactNode } from "react";
import "./AccordionSection.css";

interface Props {
  title: ReactNode;
  children: ReactNode;
}

export function AccordionSection({ title, children }: Props) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  return (
    <div
      className={`admin-section acc-section ${open ? "acc-section--open" : ""}`}
    >
      <h2>
        <button
          type="button"
          className="acc-toggle"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={bodyId}
        >
          <span>{title}</span>
          <span className="acc-chevron" aria-hidden="true">
            ▾
          </span>
        </button>
      </h2>

      {/* hidden, а не умовний рендер: введений текст не губиться при згортанні */}
      <div id={bodyId} className="acc-body" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
