// ЗГЕНЕРОВАНО: геометрія схеми «Як працює облік». Не редагуйте вручну координати ліній:
// шляхи стрілок прораховані разом із розташуванням карток.

export type NodeGroup =
  | "animals" | "breed" | "grow" | "action" | "health" | "money" | "service" | "summary";

export interface FlowNode {
  id: string;
  lines: string[]; // назва картки, 1–2 рядки
  x: number;
  y: number;
  w: number;
  h: number;
  group: NodeGroup;
  /** підсумкові картки: рядки входів (відступ від верху картки і назва джерела) */
  rows?: { y: number; label: string }[];
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  d: string; // шлях SVG від джерела до приймача
  color: string;
  both: boolean; // стрілка з обох кінців
  dashed: boolean;
  /** стрілка веде в підсумковий розділ (Календар, Статистика, Історія клітки, Собівартість) */
  summary: boolean;
  /** опис простими словами, для підказок (крок 4) */
  phrase: string;
  /** довжина шляху у одиницях схеми (для швидкості руху крапок) */
  length: number;
}

export const FLOW_WIDTH = 1970;
export const FLOW_HEIGHT = 1190;

export const GROUP_COLORS: Record<NodeGroup, string> = {"animals": "#0ea5e9", "breed": "#22c55e", "grow": "#ea580c", "action": "#fb923c", "health": "#ef4444", "money": "#ca8a04", "service": "#7c8aa5", "summary": "#8b5cf6"};

export const FLOW_NODES: FlowNode[] = [
  {"id": "rodovid", "lines": ["Родовід"], "x": 30, "y": 100, "w": 170, "h": 56, "group": "animals"},
  {"id": "numbering", "lines": ["Нумерація"], "x": 30, "y": 250, "w": 170, "h": 56, "group": "service"},
  {"id": "backup", "lines": ["Резервна копія"], "x": 30, "y": 400, "w": 170, "h": 56, "group": "service"},
  {"id": "archive", "lines": ["Архів"], "x": 30, "y": 550, "w": 170, "h": 56, "group": "service"},
  {"id": "quarantine", "lines": ["Карантин"], "x": 30, "y": 700, "w": 170, "h": 56, "group": "health"},
  {"id": "rabbits", "lines": ["Мої кролики"], "x": 245, "y": 100, "w": 170, "h": 656, "group": "animals"},
  {"id": "plan", "lines": ["Підбір пар"], "x": 460, "y": 100, "w": 170, "h": 56, "group": "breed"},
  {"id": "mating", "lines": ["Парування"], "x": 460, "y": 250, "w": 170, "h": 56, "group": "breed"},
  {"id": "paddock", "lines": ["Вольєр"], "x": 460, "y": 400, "w": 170, "h": 56, "group": "breed"},
  {"id": "weighing", "lines": ["Зважування"], "x": 460, "y": 550, "w": 170, "h": 56, "group": "grow"},
  {"id": "disinfection", "lines": ["Дезінфекція"], "x": 460, "y": 700, "w": 170, "h": 56, "group": "health"},
  {"id": "weaning", "lines": ["Відлучення"], "x": 675, "y": 250, "w": 170, "h": 56, "group": "breed"},
  {"id": "calc", "lines": ["Калькулятор", "корму"], "x": 675, "y": 700, "w": 170, "h": 56, "group": "money"},
  {"id": "fattening", "lines": ["Відгодівля"], "x": 890, "y": 250, "w": 170, "h": 56, "group": "grow"},
  {"id": "recipes", "lines": ["Раціони"], "x": 890, "y": 700, "w": 170, "h": 56, "group": "money"},
  {"id": "tobreed", "lines": ["У племінне"], "x": 1105, "y": 100, "w": 170, "h": 56, "group": "action"},
  {"id": "sale", "lines": ["Продаж"], "x": 1105, "y": 250, "w": 170, "h": 56, "group": "action"},
  {"id": "slaughter", "lines": ["Забій"], "x": 1105, "y": 400, "w": 170, "h": 56, "group": "action"},
  {"id": "vaccination", "lines": ["Вакцинація"], "x": 1105, "y": 700, "w": 170, "h": 56, "group": "health"},
  {"id": "feed", "lines": ["Корми"], "x": 1320, "y": 100, "w": 170, "h": 56, "group": "money"},
  {"id": "finance", "lines": ["Фінанси"], "x": 1320, "y": 250, "w": 170, "h": 56, "group": "money"},
  {"id": "pharmacy", "lines": ["Аптечка"], "x": 1320, "y": 400, "w": 170, "h": 56, "group": "money"},
  {"id": "treatment", "lines": ["Лікування"], "x": 1320, "y": 700, "w": 170, "h": 56, "group": "health"},
  {"id": "calendar", "lines": ["Календар"], "x": 1750, "y": 100, "w": 190, "h": 282, "group": "summary", "rows": [{"y": 63.0, "label": "Продаж"}, {"y": 85.0, "label": "Відгодівля"}, {"y": 107.0, "label": "Парування"}, {"y": 129.0, "label": "Вольєр"}, {"y": 151.0, "label": "Зважування"}, {"y": 173.0, "label": "Лікування"}, {"y": 195.0, "label": "Вакцинація"}, {"y": 217.0, "label": "Дезінфекція"}, {"y": 239.0, "label": "Мої кролики"}, {"y": 261.0, "label": "Карантин"}]},
  {"id": "statistics", "lines": ["Статистика"], "x": 1750, "y": 400, "w": 190, "h": 260, "group": "summary", "rows": [{"y": 63.0, "label": "Продаж"}, {"y": 85.0, "label": "Відгодівля"}, {"y": 107.0, "label": "Парування"}, {"y": 129.0, "label": "Вольєр"}, {"y": 151.0, "label": "Зважування"}, {"y": 173.0, "label": "Раціони"}, {"y": 195.0, "label": "Калькулятор корму"}, {"y": 217.0, "label": "Мої кролики"}, {"y": 239.0, "label": "Карантин"}]},
  {"id": "history", "lines": ["Історія клітки"], "x": 1750, "y": 700, "w": 190, "h": 260, "group": "summary", "rows": [{"y": 63.0, "label": "Продаж"}, {"y": 85.0, "label": "Відгодівля"}, {"y": 107.0, "label": "Парування"}, {"y": 129.0, "label": "Вольєр"}, {"y": 151.0, "label": "Лікування"}, {"y": 173.0, "label": "Вакцинація"}, {"y": 195.0, "label": "Дезінфекція"}, {"y": 217.0, "label": "Мої кролики"}, {"y": 239.0, "label": "Карантин"}]},
  {"id": "cost", "lines": ["Собівартість"], "x": 1750, "y": 1000, "w": 190, "h": 150, "group": "summary", "rows": [{"y": 63.0, "label": "Фінанси"}, {"y": 85.0, "label": "Відгодівля"}, {"y": 107.0, "label": "Зважування"}, {"y": 129.0, "label": "Мої кролики"}]},
];

export const FLOW_EDGES: FlowEdge[] = [
  {"id": "e_rab_plan", "from": "rabbits", "to": "plan", "d": "M415.0 128.0 L460.0 128.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Підбір пар бере самок і самців із реєстру", "length": 45},
  {"id": "e_plan_mat", "from": "plan", "to": "mating", "d": "M545.0 156.0 L545.0 250.0", "color": "#7c82a8", "both": true, "dashed": false, "summary": false, "phrase": "Виконаний підбір створює злучку або окріл", "length": 94},
  {"id": "e_rab_mat", "from": "rabbits", "to": "mating", "d": "M415.0 278.0 L460.0 278.0", "color": "#7c82a8", "both": true, "dashed": false, "summary": false, "phrase": "Батьки з реєстру, дані про окроли в реєстр", "length": 45},
  {"id": "e_mat_wean", "from": "mating", "to": "weaning", "d": "M630.0 278.0 L675.0 278.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Окріл переходить у відлучення", "length": 45},
  {"id": "e_wean_fat", "from": "weaning", "to": "fattening", "d": "M845.0 278.0 L890.0 278.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Після відлучення створюються клітки відгодівлі", "length": 45},
  {"id": "e_fat_tobreed", "from": "fattening", "to": "tobreed", "d": "M1060.0 278.0 C1130.5 278.0 1034.5 128.0 1105.0 128.0", "color": "#fb923c", "both": false, "dashed": false, "summary": false, "phrase": "Частину молодняку залишають у стаді", "length": 183},
  {"id": "e_fat_sale", "from": "fattening", "to": "sale", "d": "M1060.0 278.0 C1084.0 278.0 1081.0 278.0 1105.0 278.0", "color": "#fb923c", "both": false, "dashed": false, "summary": false, "phrase": "Частину продають", "length": 45},
  {"id": "e_fat_slaughter", "from": "fattening", "to": "slaughter", "d": "M1060.0 278.0 C1130.5 278.0 1034.5 428.0 1105.0 428.0", "color": "#fb923c", "both": false, "dashed": false, "summary": false, "phrase": "Частину забивають", "length": 183},
  {"id": "e_tobreed_rab", "from": "tobreed", "to": "rabbits", "d": "M1190.0 100.0 L1190.0 76.0 Q1190.0 62.0 1176.0 62.0 L369.0 62.0 Q355.0 62.0 355.0 76.0 L355.0 100.0", "color": "#fb923c", "both": false, "dashed": false, "summary": false, "phrase": "Новий кролик потрапляє в реєстр", "length": 900},
  {"id": "e_rab_pad", "from": "rabbits", "to": "paddock", "d": "M415.0 428.0 L460.0 428.0", "color": "#7c82a8", "both": true, "dashed": false, "summary": false, "phrase": "Кролі в вольєр, статистика вольєрів у реєстр", "length": 45},
  {"id": "e_rab_wei", "from": "rabbits", "to": "weighing", "d": "M415.0 578.0 L460.0 578.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Племінні кролі для зважування", "length": 45},
  {"id": "e_fat_wei", "from": "fattening", "to": "weighing", "d": "M1010.0 306.0 L1010.0 576.0 Q1010.0 590.0 996.0 590.0 L630.0 590.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Клітки відгодівлі для зважування", "length": 659},
  {"id": "e_fat_rab", "from": "fattening", "to": "rabbits", "d": "M950.0 306.0 L950.0 456.0 Q950.0 470.0 936.0 470.0 L415.0 470.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Кількість молодняку у верхній панелі реєстру", "length": 694},
  {"id": "e_rab_rodovid", "from": "rabbits", "to": "rodovid", "d": "M245.0 128.0 L200.0 128.0", "color": "#7c82a8", "both": true, "dashed": false, "summary": false, "phrase": "Батько й мати кролика", "length": 45},
  {"id": "e_rab_archive", "from": "rabbits", "to": "archive", "d": "M245.0 578.0 L200.0 578.0", "color": "#7c82a8", "both": true, "dashed": false, "summary": false, "phrase": "Архівація і відновлення кроликів", "length": 45},
  {"id": "e_rab_quarantine", "from": "rabbits", "to": "quarantine", "d": "M245.0 728.0 L200.0 728.0", "color": "#7c82a8", "both": true, "dashed": false, "summary": false, "phrase": "Кролик іде в карантин і повертається", "length": 45},
  {"id": "e_rab_num", "from": "rabbits", "to": "numbering", "d": "M245.0 278.0 L200.0 278.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Наступний вільний номер для нового кролика", "length": 45},
  {"id": "e_rab_backup", "from": "rabbits", "to": "backup", "d": "M245.0 428.0 L200.0 428.0", "color": "#7c82a8", "both": true, "dashed": true, "summary": false, "phrase": "Збереження і відновлення всіх даних кабінету", "length": 45},
  {"id": "e_quar_arc", "from": "quarantine", "to": "archive", "d": "M115.0 700.0 L115.0 606.0", "color": "#7c82a8", "both": false, "dashed": false, "summary": false, "phrase": "Після карантину: забій або загибель, кролик іде в архів", "length": 94},
  {"id": "e_sale_fin", "from": "sale", "to": "finance", "d": "M1275.0 278.0 L1320.0 266.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Продаж стає доходом у фінансах", "length": 47},
  {"id": "e_slaughter_fin", "from": "slaughter", "to": "finance", "d": "M1275.0 428.0 C1340.3 428.0 1254.7 290.0 1320.0 290.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Забій на власне споживання: вага туші й ціна", "length": 169},
  {"id": "e_fin_fat", "from": "finance", "to": "fattening", "d": "M1360.0 250.0 L1360.0 214.0 Q1360.0 200.0 1346.0 200.0 L1044.0 200.0 Q1030.0 200.0 1030.0 214.0 L1030.0 250.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Вага туші записується в запис відгодівлі", "length": 419},
  {"id": "e_fin_sale", "from": "finance", "to": "sale", "d": "M1360.0 306.0 L1360.0 378.0 Q1360.0 392.0 1346.0 392.0 L1249.0 392.0 Q1235.0 392.0 1235.0 378.0 L1235.0 306.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Ціна продажу вноситься у фінансах", "length": 286},
  {"id": "e_fin_feed", "from": "finance", "to": "feed", "d": "M1450.0 250.0 L1450.0 156.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Витрата «Корм» автоматично створює партію в кормах", "length": 94},
  {"id": "e_fin_pharm", "from": "finance", "to": "pharmacy", "d": "M1450.0 306.0 L1450.0 400.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Витрата «Ветеринарія» створює препарат в аптечці", "length": 94},
  {"id": "e_calc_rec", "from": "calc", "to": "recipes", "d": "M845.0 728.0 L890.0 728.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": false, "phrase": "Розрахований рецепт зберігається в раціонах", "length": 45},
  {"id": "agg_calendar_rabbits", "from": "rabbits", "to": "calendar", "d": "M378.8 756.0 L378.8 825.0 Q378.8 839.0 392.8 839.0 L1677.4 839.0 Q1691.4 839.0 1691.4 825.0 L1691.4 353.0 Q1691.4 339.0 1705.4 339.0 L1750.0 339.0", "color": "#14b8a6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1938},
  {"id": "agg_calendar_mating", "from": "mating", "to": "calendar", "d": "M588.3 306.0 L588.3 368.0 Q588.3 382.0 602.3 382.0 L1624.5 382.0 Q1638.5 382.0 1638.5 368.0 L1638.5 221.0 Q1638.5 207.0 1652.5 207.0 L1750.0 207.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 1397},
  {"id": "agg_calendar_paddock", "from": "paddock", "to": "calendar", "d": "M588.3 456.0 L588.3 466.0 Q588.3 476.0 598.3 476.0 L1629.8 476.0 Q1643.8 476.0 1643.8 462.0 L1643.8 243.0 Q1643.8 229.0 1657.8 229.0 L1750.0 229.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 1414},
  {"id": "agg_calendar_fattening", "from": "fattening", "to": "calendar", "d": "M1023.8 306.0 L1023.8 347.0 Q1023.8 361.0 1037.8 361.0 L1619.2 361.0 Q1633.2 361.0 1633.2 347.0 L1633.2 199.0 Q1633.2 185.0 1647.2 185.0 L1750.0 185.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 941},
  {"id": "agg_calendar_sale", "from": "sale", "to": "calendar", "d": "M1233.3 306.0 L1233.3 319.5 Q1233.3 333.0 1246.8 333.0 L1613.9 333.0 Q1627.9 333.0 1627.9 319.0 L1627.9 177.0 Q1627.9 163.0 1641.9 163.0 L1750.0 163.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 698},
  {"id": "agg_calendar_quarantine", "from": "quarantine", "to": "calendar", "d": "M158.3 756.0 L158.3 846.0 Q158.3 860.0 172.3 860.0 L1688.0 860.0 Q1702.0 860.0 1702.0 846.0 L1702.0 375.0 Q1702.0 361.0 1716.0 361.0 L1750.0 361.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 2179},
  {"id": "agg_calendar_weighing", "from": "weighing", "to": "calendar", "d": "M588.3 606.0 L588.3 616.0 Q588.3 626.0 598.3 626.0 L1640.4 626.0 Q1654.4 626.0 1654.4 612.0 L1654.4 265.0 Q1654.4 251.0 1668.4 251.0 L1750.0 251.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 1542},
  {"id": "agg_calendar_vaccination", "from": "vaccination", "to": "calendar", "d": "M1222.5 756.0 L1222.5 769.5 Q1222.5 783.0 1236.0 783.0 L1651.0 783.0 Q1665.0 783.0 1665.0 769.0 L1665.0 309.0 Q1665.0 295.0 1679.0 295.0 L1750.0 295.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 1027},
  {"id": "agg_calendar_treatment", "from": "treatment", "to": "calendar", "d": "M1437.5 756.0 L1437.5 762.5 Q1437.5 769.0 1444.0 769.0 L1645.7 769.0 Q1659.7 769.0 1659.7 755.0 L1659.7 287.0 Q1659.7 273.0 1673.7 273.0 L1750.0 273.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 808},
  {"id": "agg_calendar_disinfection", "from": "disinfection", "to": "calendar", "d": "M577.5 756.0 L577.5 797.0 Q577.5 811.0 591.5 811.0 L1666.8 811.0 Q1680.8 811.0 1680.8 797.0 L1680.8 331.0 Q1680.8 317.0 1694.8 317.0 L1750.0 317.0", "color": "#14b8a6", "both": true, "dashed": false, "summary": true, "phrase": "", "length": 1706},
  {"id": "agg_statistics_rabbits", "from": "rabbits", "to": "statistics", "d": "M346.2 756.0 L346.2 818.0 Q346.2 832.0 360.2 832.0 L1672.1 832.0 Q1686.1 832.0 1686.1 818.0 L1686.1 631.0 Q1686.1 617.0 1700.1 617.0 L1750.0 617.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1679},
  {"id": "agg_statistics_mating", "from": "mating", "to": "statistics", "d": "M545.0 306.0 L545.0 361.0 Q545.0 375.0 559.0 375.0 L1571.6 375.0 Q1585.6 375.0 1585.6 389.0 L1585.6 493.0 Q1585.6 507.0 1599.6 507.0 L1750.0 507.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1390},
  {"id": "agg_statistics_paddock", "from": "paddock", "to": "statistics", "d": "M545.0 456.0 L545.0 462.5 Q545.0 469.0 551.5 469.0 L1561.0 469.0 Q1575.0 469.0 1575.0 483.0 L1575.0 515.0 Q1575.0 529.0 1589.0 529.0 L1750.0 529.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1265},
  {"id": "agg_statistics_fattening", "from": "fattening", "to": "statistics", "d": "M991.2 306.0 L991.2 340.0 Q991.2 354.0 1005.2 354.0 L1582.2 354.0 Q1596.2 354.0 1596.2 368.0 L1596.2 471.0 Q1596.2 485.0 1610.2 485.0 L1750.0 485.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 922},
  {"id": "agg_statistics_sale", "from": "sale", "to": "statistics", "d": "M1190.0 306.0 L1190.0 316.0 Q1190.0 326.0 1200.0 326.0 L1598.1 326.0 Q1612.1 326.0 1612.1 340.0 L1612.1 449.0 Q1612.1 463.0 1626.1 463.0 L1750.0 463.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 703},
  {"id": "agg_statistics_quarantine", "from": "quarantine", "to": "statistics", "d": "M115.0 756.0 L115.0 839.0 Q115.0 853.0 129.0 853.0 L1682.7 853.0 Q1696.7 853.0 1696.7 839.0 L1696.7 653.0 Q1696.7 639.0 1710.7 639.0 L1750.0 639.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1930},
  {"id": "agg_statistics_weighing", "from": "weighing", "to": "statistics", "d": "M545.0 606.0 L545.0 612.5 Q545.0 619.0 551.5 619.0 L1635.1 619.0 Q1649.1 619.0 1649.1 605.0 L1649.1 565.0 Q1649.1 551.0 1663.1 551.0 L1750.0 551.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1273},
  {"id": "agg_statistics_calc", "from": "calc", "to": "statistics", "d": "M760.0 756.0 L760.0 783.0 Q760.0 797.0 774.0 797.0 L1661.5 797.0 Q1675.5 797.0 1675.5 783.0 L1675.5 609.0 Q1675.5 595.0 1689.5 595.0 L1750.0 595.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1217},
  {"id": "agg_statistics_recipes", "from": "recipes", "to": "statistics", "d": "M975.0 756.0 L975.0 776.0 Q975.0 790.0 989.0 790.0 L1656.3 790.0 Q1670.3 790.0 1670.3 776.0 L1670.3 587.0 Q1670.3 573.0 1684.3 573.0 L1750.0 573.0", "color": "#8b5cf6", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1010},
  {"id": "agg_history_rabbits", "from": "rabbits", "to": "history", "d": "M313.8 756.0 L313.8 811.0 Q313.8 825.0 327.8 825.0 L1529.3 825.0 Q1543.3 825.0 1543.3 839.0 L1543.3 903.0 Q1543.3 917.0 1557.3 917.0 L1750.0 917.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1581},
  {"id": "agg_history_mating", "from": "mating", "to": "history", "d": "M501.7 306.0 L501.7 354.0 Q501.7 368.0 515.7 368.0 L1576.9 368.0 Q1590.9 368.0 1590.9 382.0 L1590.9 793.0 Q1590.9 807.0 1604.9 807.0 L1750.0 807.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1733},
  {"id": "agg_history_paddock", "from": "paddock", "to": "history", "d": "M501.7 456.0 L501.7 459.0 Q501.7 462.0 504.7 462.0 L1566.3 462.0 Q1580.3 462.0 1580.3 476.0 L1580.3 815.0 Q1580.3 829.0 1594.3 829.0 L1750.0 829.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1610},
  {"id": "agg_history_fattening", "from": "fattening", "to": "history", "d": "M958.8 306.0 L958.8 333.0 Q958.8 347.0 972.8 347.0 L1587.5 347.0 Q1601.5 347.0 1601.5 361.0 L1601.5 771.0 Q1601.5 785.0 1615.5 785.0 L1750.0 785.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1254},
  {"id": "agg_history_sale", "from": "sale", "to": "history", "d": "M1146.7 306.0 L1146.7 312.5 Q1146.7 319.0 1153.2 319.0 L1603.4 319.0 Q1617.4 319.0 1617.4 333.0 L1617.4 749.0 Q1617.4 763.0 1631.4 763.0 L1750.0 763.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1047},
  {"id": "agg_history_quarantine", "from": "quarantine", "to": "history", "d": "M71.7 756.0 L71.7 832.0 Q71.7 846.0 85.7 846.0 L1524.0 846.0 Q1538.0 846.0 1538.0 860.0 L1538.0 925.0 Q1538.0 939.0 1552.0 939.0 L1750.0 939.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1845},
  {"id": "agg_history_vaccination", "from": "vaccination", "to": "history", "d": "M1157.5 756.0 L1157.5 766.0 Q1157.5 776.0 1167.5 776.0 L1545.2 776.0 Q1559.2 776.0 1559.2 790.0 L1559.2 859.0 Q1559.2 873.0 1573.2 873.0 L1750.0 873.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 695},
  {"id": "agg_history_treatment", "from": "treatment", "to": "history", "d": "M1372.5 756.0 L1372.5 759.0 Q1372.5 762.0 1375.5 762.0 L1550.5 762.0 Q1564.5 762.0 1564.5 776.0 L1564.5 837.0 Q1564.5 851.0 1578.5 851.0 L1750.0 851.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 461},
  {"id": "agg_history_disinfection", "from": "disinfection", "to": "history", "d": "M512.5 756.0 L512.5 790.0 Q512.5 804.0 526.5 804.0 L1539.9 804.0 Q1553.9 804.0 1553.9 818.0 L1553.9 881.0 Q1553.9 895.0 1567.9 895.0 L1750.0 895.0", "color": "#ec4899", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1361},
  {"id": "agg_cost_finance", "from": "finance", "to": "cost", "d": "M1405.0 306.0 L1405.0 309.0 Q1405.0 312.0 1408.0 312.0 L1608.6 312.0 Q1622.6 312.0 1622.6 326.0 L1622.6 1049.0 Q1622.6 1063.0 1636.6 1063.0 L1750.0 1063.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1090},
  {"id": "agg_cost_fattening", "from": "fattening", "to": "cost", "d": "M926.2 306.0 L926.2 326.0 Q926.2 340.0 940.2 340.0 L1592.8 340.0 Q1606.8 340.0 1606.8 354.0 L1606.8 1071.0 Q1606.8 1085.0 1620.8 1085.0 L1750.0 1085.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1587},
  {"id": "agg_cost_rabbits", "from": "rabbits", "to": "cost", "d": "M281.2 756.0 L281.2 804.0 Q281.2 818.0 295.2 818.0 L1534.6 818.0 Q1548.6 818.0 1548.6 832.0 L1548.6 1115.0 Q1548.6 1129.0 1562.6 1129.0 L1750.0 1129.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1826},
  {"id": "agg_cost_weighing", "from": "weighing", "to": "cost", "d": "M501.7 606.0 L501.7 609.0 Q501.7 612.0 504.7 612.0 L1555.7 612.0 Q1569.7 612.0 1569.7 626.0 L1569.7 1093.0 Q1569.7 1107.0 1583.7 1107.0 L1750.0 1107.0", "color": "#ca8a04", "both": false, "dashed": false, "summary": true, "phrase": "", "length": 1738},
];
