// Додано: векторні іконки груп довідника замість емодзі (лише заголовки груп).
// Емодзі в даних (groupIcon) не видалено: вони лишаються запасним варіантом
// для нової групи, якої ще немає в таблиці нижче.
import type { CSSProperties } from "react";
import {
  Newspaper,
  PawPrint,
  Brain,
  Rocket,
  Calculator,
  ArrowLeftRight,
  Baby,
  Dna,
  Brush,
  Scissors,
  HeartPulse,
  Carrot,
  Warehouse,
  ChartColumn,
  House,
  CalendarCheck,
  Megaphone,
  CloudSunRain,
  Utensils,
  Trophy,
  Wrench,
  Cpu,
  Syringe,
  BriefcaseMedical,
  type LucideIcon,
} from "lucide-react";
import "./GroupIcon.css";

// Ключ — точна назва групи (groupTitle). Друге значення — відтінок (0-360).
const ICONS: Record<string, [LucideIcon, number]> = {
  "З чого почати": [Rocket, 18],
  "Знайомство з твариною": [PawPrint, 32],
  "Порівняння та співжиття": [ArrowLeftRight, 200],
  Житло: [Warehouse, 24],
  "Поведінка та психологія": [Brain, 280],
  Харчування: [Carrot, 28],
  Догляд: [Brush, 175],
  Розведення: [Baby, 330],
  Помісь: [Dna, 255],
  "Здоров'я": [HeartPulse, 350],
  "Лікування та ветеринарна допомога": [BriefcaseMedical, 5],
  "Сезонні загрози": [CloudSunRain, 210],
  "Ветеринарні маніпуляції": [Syringe, 190],
  Планування: [CalendarCheck, 225],
  "Інструменти та обладнання": [Wrench, 215],
  Калькулятори: [Calculator, 160],
  "Забій та переробка": [Utensils, 12],
  "Племінна справа та виставки": [Trophy, 42],
  "Управління господарством": [ChartColumn, 145],
  "Просування господарства та репутація": [Megaphone, 305],
  "Крафтове виробництво": [Scissors, 265],
  "Технології та автоматизація": [Cpu, 235],
  "Кролик як домашній улюбленець": [House, 95],
  Статті: [Newspaper, 185],
};

interface Props {
  title: string;
  fallback: string;
}

const GroupIcon = ({ title, fallback }: Props) => {
  const entry = ICONS[title];
  if (!entry) return <>{fallback}</>;

  const [Icon, hue] = entry;
  return (
    <span
      className="group-icon"
      style={{ "--gi-hue": hue } as CSSProperties}
      aria-hidden="true"
    >
      <Icon size={22} strokeWidth={1.9} />
    </span>
  );
};

export default GroupIcon;
