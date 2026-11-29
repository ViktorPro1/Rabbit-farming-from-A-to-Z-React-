import { Info } from "lucide-react";
import PageLayout from "../../components/PageLayout/PageLayout";
import AccountingFlow from "./AccountingFlow";
import "./HowAccountingWorks.css";

// Додано (крок 1): публічна сторінка «Як працює облік». Доступна гостю,
// сесія не потрібна.
// Змінено (крок 2): замість тимчасового місця під схему тепер
// підключено компонент AccountingFlow із нерухомою схемою.
// Змінено (крок 5): оновлено текст примітки для телефона. Тепер там
// за замовчуванням список розділів, а схему можна увімкнути кнопкою.
const HowAccountingWorks = () => {
  return (
    <PageLayout
      title="Як працює облік"
      subtitle="Як дані рухаються між розділами особистого кабінету: від підбору пар до фінансів"
      shareTitle="Як працює облік — Кролівництво від А до Я"
    >
      <section className="how-accounting-page">
        {/* Примітка видима лише на вузьких екранах (див. CSS) */}
        <p className="how-accounting-note" role="note">
          <Info size={18} strokeWidth={2.5} aria-hidden="true" />
          <span>
            На телефоні розділи показано списком: натисніть на розділ, щоб
            побачити його зв’язки. Широку схему можна увімкнути кнопкою «Схема»
            і гортати вбік. Увесь процес цілком краще видно на комп’ютері.
          </span>
        </p>

        <AccountingFlow />
      </section>
    </PageLayout>
  );
};

export default HowAccountingWorks;
