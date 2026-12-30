import { useState } from "react";
import { Link } from "react-router-dom";
import "./Bonitation.css";
import ShareButton from "../../components/ShareButton/ShareButton";

const traits = [
  [
    "Породність",
    "Підтверджується племінними записами та виразністю ознак породи. В «еліту» та I клас потрапляють лише чистопородні кролі.",
  ],
  [
    "Жива маса",
    "Визначається індивідуальним зважуванням з точністю до 0,1 кг і порівнюється з мінімальними вимогами для породи та віку.",
  ],
  [
    "Будова тіла",
    "Оцінюють кістяк, груди, голову, спину та кінцівки. Без недоліків: «еліта» та I клас; один недолік: II клас; два й більше: III клас. Кролів із вадами вибраковують.",
  ],
  [
    "Густота хутра",
    "Волосяний покрив роздмухують проти росту посередині хребта й дивляться, скільки шкіри видно на дні «розетки».",
  ],
  [
    "Забарвлення",
    "Перевіряють при гарному розсіяному світлі. У м’ясо-шкуркових порід воно може знизити загальний клас не більш ніж на один.",
  ],
  [
    "Пухова продуктивність",
    "Для пухових порід: у дорослих за збором пуху за рік, у молодняку за двома першими зборами у 2 та 4 місяці.",
  ],
];

const ages = [2, 3, 4, 5, 6, 7, 8, 9];

// Мінімальна жива маса, кг: [еліта, I, II, III] для 2–9 місяців
const weights: Record<string, number[][]> = {
  "Білий велетень": [
    [1.8, 1.7, 1.6, 1.4],
    [2.6, 2.4, 2.2, 1.9],
    [3.3, 3.0, 2.7, 2.3],
    [3.9, 3.5, 3.1, 2.6],
    [4.5, 4.0, 3.5, 3.0],
    [5.0, 4.3, 3.8, 3.3],
    [5.3, 4.6, 4.1, 3.6],
    [5.5, 4.8, 4.4, 3.9],
  ],
  "Шиншила, чорно-бурий, сірий велетень, сріблястий": [
    [1.7, 1.6, 1.5, 1.3],
    [2.5, 2.3, 2.1, 1.8],
    [3.2, 2.9, 2.6, 2.2],
    [3.8, 3.4, 3.0, 2.5],
    [4.3, 3.8, 3.3, 2.8],
    [4.8, 4.2, 3.7, 3.1],
    [5.1, 4.4, 3.9, 3.4],
    [5.3, 4.6, 4.2, 3.7],
  ],
  "Віденський голубий, радянський мардер": [
    [1.5, 1.4, 1.3, 1.2],
    [2.2, 2.0, 1.8, 1.6],
    [2.9, 2.6, 2.3, 2.1],
    [3.5, 3.1, 2.7, 2.3],
    [4.0, 3.5, 3.0, 2.5],
    [4.4, 3.9, 3.4, 2.9],
    [4.7, 4.2, 3.7, 3.2],
    [4.9, 4.4, 3.9, 3.4],
  ],
  "Новозеландська біла, каліфорнійська": [
    [1.8, 1.6, 1.5, 1.3],
    [2.6, 2.3, 2.1, 1.8],
    [3.2, 2.8, 2.5, 2.1],
    [3.7, 3.2, 2.8, 2.3],
    [4.0, 3.5, 3.1, 2.5],
    [4.2, 3.6, 3.2, 2.6],
    [4.5, 3.8, 3.4, 2.8],
    [4.7, 4.0, 3.6, 2.9],
  ],
  "Біла пухова": [
    [1.5, 1.4, 1.3, 1.1],
    [2.1, 1.9, 1.7, 1.4],
    [2.7, 2.4, 2.1, 1.7],
    [3.2, 2.8, 2.4, 1.9],
    [3.7, 3.2, 2.2, 2.1],
    [4.1, 3.5, 3.0, 2.3],
    [4.4, 3.7, 3.2, 2.4],
    [4.6, 3.9, 3.4, 2.5],
  ],
};

const fur = [
  ["Еліта", "Шкіри на дні «розетки» майже не видно"],
  ["I клас", "Видно до 2 мм² шкіри"],
  ["II клас", "Видно від 2 до 4 мм²"],
  ["III клас", "Видно від 4 до 6 мм²"],
];

const down = [
  ["Еліта", 500, 450, 60],
  ["I клас", 450, 400, 50],
  ["II клас", 400, 350, 40],
  ["III клас", 300, 300, 30],
];

const steps = [
  [
    "Підготовка",
    "Ветеринарний огляд, перевірка номерів, вибракування хворих, уточнення племінних записів.",
  ],
  ["Огляд", "Кроля беруть до рук, оцінюють будову тіла, вгодованість і хутро."],
  ["Зважування та оцінка", "Кожну ознаку оцінюють окремо."],
  [
    "Комплексний клас",
    "Клас визначає найслабша з оцінок (з обмеженням для забарвлення). Хто не відповідає III класу, той позакласний.",
  ],
  [
    "Записи та відбір",
    "Результати вносять у виробничо-бонітувальний журнал (форма № 9-крол) і вирішують, кого залишити.",
  ],
];

const Bonitation = () => {
  const [breed, setBreed] = useState(Object.keys(weights)[0]);

  return (
    <main className="bonitation-page">
      <header className="bonitation-header">
        <h1>Бонітування кролів</h1>
        <p>
          Комплексна оцінка кроля за продуктивністю, походженням і відтворною
          здатністю.
        </p>
      </header>

      <div className="bonitation-wrap">
        <section className="bonitation-card">
          <h2>Навіщо та коли проводять</h2>
          <p>
            Бонітування визначає клас тварини і те, як її використовувати далі:
            для племені, виробництва чи вибракування.
          </p>
          <p>
            <b>Дорослих кролів</b> бонітують щороку в листопаді–грудні.{" "}
            <b>Молодняк</b> у племінних господарствах оцінюють у 3 місяці, а
            призначений на продаж для відтворення — з 2 місяців.
          </p>
        </section>

        <h2 className="bonitation-title">Що оцінюють</h2>
        <div className="bonitation-grid">
          {traits.map(([title, text]) => (
            <article className="bonitation-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <h2 className="bonitation-title">Мінімальна жива маса, кг</h2>
        <label className="bonitation-select" htmlFor="bonitation-breed">
          Порода
          <select
            id="bonitation-breed"
            name="breed"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
          >
            {Object.keys(weights).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="bonitation-table-wrap">
          <table className="bonitation-table">
            <thead>
              <tr>
                <th>Вік, міс.</th>
                <th>Еліта</th>
                <th>I</th>
                <th>II</th>
                <th>III</th>
              </tr>
            </thead>
            <tbody>
              {weights[breed].map((row, i) => (
                <tr key={ages[i]}>
                  <td>{ages[i]}</td>
                  {row.map((value, j) => (
                    <td key={j}>{value.toFixed(1).replace(".", ",")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="bonitation-title">Густота хутра</h2>
        <div className="bonitation-table-wrap">
          <table className="bonitation-table">
            <thead>
              <tr>
                <th>Клас</th>
                <th>Ознака</th>
              </tr>
            </thead>
            <tbody>
              {fur.map(([cls, text]) => (
                <tr key={cls}>
                  <td>{cls}</td>
                  <td>{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="bonitation-title">Збір пуху, г</h2>
        <div className="bonitation-table-wrap">
          <table className="bonitation-table">
            <thead>
              <tr>
                <th>Клас</th>
                <th>Самиці</th>
                <th>Самці</th>
                <th>Молодняк</th>
              </tr>
            </thead>
            <tbody>
              {down.map(([cls, f, m, y]) => (
                <tr key={cls}>
                  <td>{cls}</td>
                  <td>{f}</td>
                  <td>{m}</td>
                  <td>{y}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="bonitation-title">Порядок проведення</h2>
        <ol className="bonitation-steps">
          {steps.map(([title, text]) => (
            <li className="bonitation-card" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <p className="bonitation-source">
          За «Інструкцією з бонітування кролів» (наказ Мінагрополітики № 351 від
          25.09.2003, зі змінами 2017 року).
        </p>

        <nav className="bonitation-related">
          <span>Читайте також</span>
          <Link to="/biosecurity">Біобезпека та карантин</Link>
          <Link to="/disinfection">Дезінфекція</Link>
          <Link to="/parasites">Паразити</Link>
        </nav>
        <div className="bonitation-footer">
          <Link to="/" className="bonitation-home">
            ← На головну
          </Link>
          <ShareButton title="Бонітування кролів" />
        </div>
      </div>
    </main>
  );
};

export default Bonitation;
