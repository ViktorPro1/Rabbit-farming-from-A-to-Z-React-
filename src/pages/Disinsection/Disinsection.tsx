import { Link } from "react-router-dom";
import "./Disinsection.css";
import ShareButton from "../../components/ShareButton/ShareButton";

const insectGroups = [
  {
    title: "Мухи",
    tag: "Літній ризик",
    text: "Розмножуються у вологому гної, залишках корму та забрудненій підстилці. Дорослі мухи турбують тварин і можуть механічно переносити збудників.",
    actions: [
      "Регулярно прибирати гній і мокру підстилку.",
      "Не залишати розсипаний корм та органічні відходи.",
      "За потреби застосовувати дозволені засоби проти мух поза доступом кролів.",
    ],
  },
  {
    title: "Комарі та мошки",
    tag: "Сезонна загроза",
    text: "Кровосисні комахи створюють стрес і можуть брати участь у поширенні окремих інфекцій. Особливо важливо не допускати їх масового розмноження біля кліток.",
    actions: [
      "Прибрати ємності зі стоячою водою.",
      "Оглянути бочки, жолоби та місця накопичення води.",
      "Використовувати фізичні бар’єри: сітки та захисні екрани.",
    ],
  },
  {
    title: "Блохи, воші та кліщі",
    tag: "Паразити тварин",
    text: "Ці паразити можуть безпосередньо шкодити кролям. Якщо є свербіж, лисини, кірочки або занепокоєння, потрібен огляд тварини та уточнення причини.",
    actions: [
      "Оглянути шерсть, шкіру та ділянки навколо вух.",
      "Не обробляти кролів побутовими інсектицидами.",
      "Препарат для тварин і схему застосування узгодити з ветеринарним лікарем.",
    ],
  },
  {
    title: "Таргани та мурахи",
    tag: "Санітарний контроль",
    text: "З’являються там, де є доступ до корму, води та укриттів. Їхня присутність часто вказує на проблеми зі зберіганням кормів або прибиранням.",
    actions: [
      "Зберігати корми в закритих ємностях.",
      "Прибирати крихти та залишки корму.",
      "Закривати щілини й місця проникнення комах.",
    ],
  },
];

const prevention = [
  ["Щодня", "Прибирати розсипаний корм, мокрі ділянки та органічні залишки."],
  [
    "Щотижня",
    "Оглядати піддони, місця накопичення гною, кути й зони зберігання корму.",
  ],
  [
    "У теплий сезон",
    "Посилити контроль мух і комарів, прибрати стоячу воду, перевіряти сітки.",
  ],
  [
    "За появи комах",
    "Встановити джерело їх появи та обрати цільовий метод боротьби.",
  ],
];

const mistakes = [
  [
    "Обробляти кролів препаратом для приміщень",
    "Можливе отруєння або подразнення.",
    "Використовувати на тваринах лише ветеринарний препарат, призначений саме для кролів.",
  ],
  [
    "Розпилювати інсектицид біля корму та води",
    "Забруднення корму, поїлок і поверхонь.",
    "Прибрати або герметично захистити корм, воду та інвентар; дотримуватися етикетки засобу.",
  ],
  [
    "Боротися лише з дорослими мухами",
    "Комахи швидко з’являються з личинок.",
    "Одночасно усувати місця розмноження: гній, мокру підстилку та органічні залишки.",
  ],
  [
    "Змішувати різні препарати",
    "Непередбачувана реакція та небезпечні випари.",
    "Не змішувати засоби, якщо така сумісність прямо не дозволена виробником.",
  ],
];

const Disinsection = () => (
  <main className="disinsection-page">
    <header className="disinsection-hero">
      <div className="disinsection-hero-inner">
        <h1>Дезінсекція у кролівництві</h1>
        <p>
          Контроль мух, комарів, кліщів та інших шкідливих комах у господарстві.
        </p>
        <div className="disinsection-hero-line">
          <span>Профілактика</span>
          <span>Виявлення</span>
          <span>Безпечна обробка</span>
        </div>
      </div>
    </header>

    <div className="disinsection-content">
      <section className="disinsection-intro">
        <div className="disinsection-intro-mark">01</div>
        <div>
          <h2>Що таке дезінсекція?</h2>
          <p>
            Дезінсекція — це комплекс заходів зі знищення або контролю
            чисельності шкідливих комах та інших членистоногих. У кролівництві
            вона охоплює не лише обробку приміщень, а й усунення місць, де
            шкідники живуть і розмножуються.
          </p>
          <p className="disinsection-highlight">
            Головний принцип: спочатку знайти джерело комах, потім обрати метод
            боротьби. Саме обприскування без санітарного прибирання зазвичай не
            розв’язує проблему надовго.
          </p>
        </div>
      </section>

      <section className="disinsection-section">
        <div className="disinsection-heading">
          <span>02 / Кого контролюємо</span>
          <h2>Основні шкідники на кролефермі</h2>
        </div>
        <div className="disinsection-pest-grid">
          {insectGroups.map((item) => (
            <article className="disinsection-pest-card" key={item.title}>
              <div className="disinsection-pest-top">
                <span>{item.tag}</span>
                <span className="disinsection-pest-dot" />
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <div className="disinsection-action-title">Що робити</div>
              <ul>
                {item.actions.map((action) => (
                  <li key={action}>{action}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="disinsection-section disinsection-flow-section">
        <div className="disinsection-heading">
          <span>03 / Практичний порядок</span>
          <h2>Як організувати дезінсекцію</h2>
        </div>
        <div className="disinsection-flow">
          <article>
            <b>01</b>
            <h3>Огляд</h3>
            <p>Визначити вид комах, місце їх появи та масштаб проблеми.</p>
          </article>
          <article>
            <b>02</b>
            <h3>Санітарне прибирання</h3>
            <p>
              Видалити гній, мокру підстилку, залишки корму й інші органічні
              відходи.
            </p>
          </article>
          <article>
            <b>03</b>
            <h3>Вибір методу</h3>
            <p>
              Застосувати механічні бар’єри, санітарні заходи або дозволений
              інсектицид.
            </p>
          </article>
          <article>
            <b>04</b>
            <h3>Контроль результату</h3>
            <p>
              Повторно оглянути місця ризику та перевірити, чи зменшилася
              кількість комах.
            </p>
          </article>
        </div>
      </section>

      <section className="disinsection-section">
        <div className="disinsection-heading">
          <span>04 / Профілактичний календар</span>
          <h2>Регулярні заходи</h2>
        </div>
        <div className="disinsection-calendar">
          {prevention.map(([period, task]) => (
            <div className="disinsection-calendar-row" key={period}>
              <strong>{period}</strong>
              <p>{task}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="disinsection-warning">
        <div className="disinsection-warning-symbol">!</div>
        <div>
          <h2>Безпека кролів — обов’язкова умова</h2>
          <p>
            Не використовуйте побутові аерозолі, димові шашки чи інсектициди без
            підтвердження, що вони дозволені для відповідного об’єкта та
            безпечні за умов утримання кролів. Під час обробки тварин, корм,
            воду й інвентар потрібно прибрати або надійно захистити. Повернення
            тварин, провітрювання та повторний доступ до поверхонь — лише за
            інструкцією конкретного засобу.
          </p>
        </div>
      </section>

      <section className="disinsection-section">
        <div className="disinsection-heading">
          <span>05 / Чого уникати</span>
          <h2>Поширені помилки</h2>
        </div>
        <div className="disinsection-mistakes">
          {mistakes.map(([mistake, consequence, solution], index) => (
            <article key={mistake}>
              <span className="disinsection-mistake-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{mistake}</h3>
                <p>
                  <b>Ризик:</b> {consequence}
                </p>
                <p>
                  <b>Правильний підхід:</b> {solution}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="disinsection-bottom-note">
        <h2>Важливо пам’ятати</h2>
        <p>
          Дезінсекція не замінює дезінфекцію. Перша спрямована на комах і
          кліщів, друга — на збудників інфекційних хвороб. За підозри на
          паразитарне ураження кроля потрібна окрема діагностика та ветеринарне
          лікування.
        </p>
      </section>

      <nav className="disinsection-related">
        <span>Пов’язані теми</span>
        <Link to="/disinfection">Дезінфекція</Link>
        <Link to="/deratization">Дератизація</Link>
        <Link to="/parasites">Паразити</Link>
        <Link to="/biosecurity">Біобезпека та карантин</Link>
      </nav>

      <div className="disinsection-footer">
        <Link to="/" className="disinsection-home">
          ← На головну
        </Link>
        <ShareButton title="Дезінсекція у кролівництві" />
      </div>
    </div>
  </main>
);

export default Disinsection;
