// Розрахунок класу за «Інструкцією з бонітування кролів»
// (наказ Мінагрополітики № 351 від 25.09.2003, зі змінами 2017 року).

// Оцінки: 4 = еліта, 3 = I, 2 = II, 1 = III, 0 = нижче III
export type Score = 0 | 1 | 2 | 3 | 4;
export type Result = "elite" | "first" | "second" | "third" | "none" | "cull";
export type BreedGroup = "white" | "chinchilla" | "vienna" | "newzealand" | "down";

export const RESULT_LABELS: Record<Result, string> = {
  elite: "Еліта",
  first: "I клас",
  second: "II клас",
  third: "III клас",
  none: "Позакласний",
  cull: "Вибракувати",
};

const BY_SCORE: Result[] = ["none", "third", "second", "first", "elite"];
export const scoreLabel = (score: number) => RESULT_LABELS[BY_SCORE[score]];

export const BREED_GROUPS: Record<BreedGroup, string> = {
  white: "Білий велетень",
  chinchilla: "Шиншила, чорно-бурий, сірий велетень, сріблястий",
  vienna: "Віденський голубий, радянський мардер",
  newzealand: "Новозеландська біла, каліфорнійська",
  down: "Біла пухова",
};

// Додаток 1: мінімальна жива маса, кг: [еліта, I, II, III] для 2–9 місяців
const WEIGHTS: Record<BreedGroup, number[][]> = {
  white: [
    [1.8, 1.7, 1.6, 1.4], [2.6, 2.4, 2.2, 1.9], [3.3, 3.0, 2.7, 2.3],
    [3.9, 3.5, 3.1, 2.6], [4.5, 4.0, 3.5, 3.0], [5.0, 4.3, 3.8, 3.3],
    [5.3, 4.6, 4.1, 3.6], [5.5, 4.8, 4.4, 3.9],
  ],
  chinchilla: [
    [1.7, 1.6, 1.5, 1.3], [2.5, 2.3, 2.1, 1.8], [3.2, 2.9, 2.6, 2.2],
    [3.8, 3.4, 3.0, 2.5], [4.3, 3.8, 3.3, 2.8], [4.8, 4.2, 3.7, 3.1],
    [5.1, 4.4, 3.9, 3.4], [5.3, 4.6, 4.2, 3.7],
  ],
  vienna: [
    [1.5, 1.4, 1.3, 1.2], [2.2, 2.0, 1.8, 1.6], [2.9, 2.6, 2.3, 2.1],
    [3.5, 3.1, 2.7, 2.3], [4.0, 3.5, 3.0, 2.5], [4.4, 3.9, 3.4, 2.9],
    [4.7, 4.2, 3.7, 3.2], [4.9, 4.4, 3.9, 3.4],
  ],
  newzealand: [
    [1.8, 1.6, 1.5, 1.3], [2.6, 2.3, 2.1, 1.8], [3.2, 2.8, 2.5, 2.1],
    [3.7, 3.2, 2.8, 2.3], [4.0, 3.5, 3.1, 2.5], [4.2, 3.6, 3.2, 2.6],
    [4.5, 3.8, 3.4, 2.8], [4.7, 4.0, 3.6, 2.9],
  ],
  down: [
    [1.5, 1.4, 1.3, 1.1], [2.1, 1.9, 1.7, 1.4], [2.7, 2.4, 2.1, 1.7],
    [3.2, 2.8, 2.4, 1.9],
    // 2.2 кг для II класу в 6 місяців: так записано в інструкції (схоже на описку)
    [3.7, 3.2, 2.2, 2.1],
    [4.1, 3.5, 3.0, 2.3], [4.4, 3.7, 3.2, 2.4], [4.6, 3.9, 3.4, 2.5],
  ],
};

// Додаток 3: пух, г: [еліта, I, II, III]
const DOWN = {
  female: [500, 450, 400, 300],
  male: [450, 400, 350, 300],
  young: [60, 50, 40, 30],
};

// Вгадує групу за назвою породи з картки; помісі та інші породи — null
export function guessBreedGroup(breed: string): BreedGroup | null {
  const b = breed.toLowerCase();
  if (/поміс|гібрид|метис|\bх\b|×/.test(b)) return null;
  if (b.includes("пухов")) return "down";
  if (b.includes("біл") && b.includes("велет")) return "white";
  if (/шиншил|чорно-бур|сріблясти/.test(b)) return "chinchilla";
  if (b.includes("сір") && b.includes("велет")) return "chinchilla";
  if (/віденськ|мардер/.test(b)) return "vienna";
  if (/новозеланд|каліфорн/.test(b)) return "newzealand";
  return null;
}

// Повні місяці між народженням і оцінкою (дати у форматі РРРР-ММ-ДД)
export function fullMonths(birth: string, date: string): number | null {
  if (!birth || !date) return null;
  const [y1, m1, d1] = birth.slice(0, 10).split("-").map(Number);
  const [y2, m2, d2] = date.split("-").map(Number);
  const months = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  return months >= 0 ? months : null;
}

const byMinimum = (value: number, limits: number[]): Score => {
  const index = limits.findIndex((min) => value >= min);
  return (index === -1 ? 0 : 4 - index) as Score;
};

export interface GradeInput {
  group: BreedGroup | null;
  ageMonths: number;
  gender: "male" | "female";
  purebred: boolean;
  weightKg: number | null;
  bodyDefects: 0 | 1 | 2;
  hasVada: boolean;
  fur: Score | null;
  color: Score | null;
  downGrams: number | null;
}

export interface GradeOutput {
  result: Result;
  // Що не вдалося оцінити: тоді клас лише попередній
  missing: string[];
  details: { label: string; value: string }[];
}

export function grade(input: GradeInput): GradeOutput {
  const { group, ageMonths } = input;
  const isDown = group === "down";
  const missing: string[] = [];
  const details: GradeOutput["details"] = [];
  const scores: number[] = [];

  const add = (label: string, score: number) => {
    scores.push(score);
    details.push({ label, value: scoreLabel(score) });
  };

  // Будова тіла: без недоліків — еліта, один — II, два й більше — III
  add("Будова тіла", [4, 2, 1][input.bodyDefects]);

  // Породність: непородні та помісі не вище II класу
  if (!input.purebred || !group) add("Породність", 2);
  else add("Породність", 4);

  // Жива маса: норми є лише для 2–9 місяців і перелічених порід
  if (!group) missing.push("жива маса (немає норм для цієї породи)");
  else if (ageMonths > 9) missing.push("жива маса (норми лише до 9 місяців)");
  else if (input.weightKg === null) missing.push("жива маса");
  else {
    // Порівнюємо з точністю до 0,1 кг, як вимагає інструкція
    const kg = Math.round(input.weightKg * 10) / 10;
    add("Жива маса", byMinimum(kg, WEIGHTS[group][ageMonths - 2]));
  }

  if (isDown) {
    // Пух молодняку оцінюють за двома першими зборами (2 і 4 місяці)
    if (input.downGrams !== null) {
      const key = ageMonths < 10 ? "young" : input.gender;
      add("Пух", byMinimum(input.downGrams, DOWN[key]));
    } else if (ageMonths >= 4) missing.push("збір пуху");
  } else if (input.fur === null) missing.push("густота хутра");
  else add("Густота хутра", input.fur);

  let total = Math.min(...scores);

  // Забарвлення: у 2–3 місяці не враховується (п. 2.7.6)
  if (ageMonths >= 4) {
    if (input.color === null) missing.push("забарвлення");
    else {
      details.push({ label: "Забарвлення", value: scoreLabel(input.color) });
      // У м'ясо-шкуркових забарвлення знижує клас не більш ніж на один (п. 2.7.5)
      const limited =
        group === "white" || group === "chinchilla" || group === "vienna";
      total = Math.min(
        total,
        limited ? Math.max(input.color, total - 1) : input.color,
      );
    }
  }

  return {
    result: input.hasVada ? "cull" : BY_SCORE[total],
    missing,
    details,
  };
}
