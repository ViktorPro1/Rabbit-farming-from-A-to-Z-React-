import { Link } from "react-router-dom";
import "./Deratization.css";
import ShareButton from "../../components/ShareButton/ShareButton";

const riskZones = [
  {
    zone: "Склад кормів",
    level: "Високий ризик",
    detail:
      "Розсипане зерно, відкриті мішки та щілини створюють для мишей і щурів доступ до їжі та укриття.",
    check: "Оглядати мішки, кути, полиці, підлогу та місця біля дверей.",
  },
  {
    zone: "Клітки та господарські споруди",
    level: "Потребує контролю",
    detail:
      "Гризуни можуть пошкоджувати матеріали, забруднювати корм і воду, залишати послід та сечу.",
    check:
      "Перевіряти простір під клітками, проходи, отвори й місця біля стін.",
  },
  {
    zone: "Гнойова зона та сміття",
    level: "Потребує контролю",
    detail:
      "Безлад, залишки корму та захаращення дають гризунам укриття поблизу господарства.",
    check:
      "Не накопичувати відходи біля кліток, підтримувати порядок і сухість.",
  },
];

const evidence = [
  [
    "Послід",
    "Шукати дрібні темні гранули вздовж стін, біля кормів і в укриттях.",
  ],
  [
    "Погризені матеріали",
    "Оглядати мішки, деревину, пластик, кабелі та упаковку.",
  ],
  [
    "Сліди руху",
    "Звертати увагу на протоптані маршрути, жирні сліди вздовж стін і нори.",
  ],
  [
    "Зіпсований корм",
    "Перевіряти запах, забруднення та пошкодження тари; сумнівний корм не згодовувати.",
  ],
];

const controlPlan = [
  [
    "1. Перекрити доступ",
    "Закрити отвори та щілини, встановити дверні ущільнювачі, захистити вентиляційні отвори міцною сіткою.",
  ],
  [
    "2. Забрати кормову базу",
    "Зберігати корми в міцних закритих контейнерах, одразу прибирати розсипане зерно та залишки корму.",
  ],
  [
    "3. Усунути укриття",
    "Прибрати непотрібні матеріали, регулярно очищати територію та не створювати захаращених зон.",
  ],
  [
    "4. Контролювати чисельність",
    "Використовувати механічні пастки або спеціалізовані засоби в захищених станціях, недоступних для кролів та інших тварин.",
  ],
  [
    "5. Перевірити результат",
    "Фіксувати місця виявлення слідів, перевіряти пастки та усувати причини повторної появи гризунів.",
  ],
];

const Deratization = () => (
  <main className="deratization-page">
    <header className="deratization-header">
      <div className="deratization-header-inner">
        <h1>Дератизація</h1>
        <p>
          Як виявляти, стримувати та контролювати мишей і щурів у кролівницькому
          господарстві.
        </p>
        <div className="deratization-header-stats">
          <div>
            <strong>01</strong>
            <span>Виявити</span>
          </div>
          <div>
            <strong>02</strong>
            <span>Обмежити доступ</span>
          </div>
          <div>
            <strong>03</strong>
            <span>Контролювати</span>
          </div>
        </div>
      </div>
    </header>

    <div className="deratization-layout">
      <div className="deratization-main">
        <section className="deratization-lead">
          <h2>Чому гризуни — це проблема?</h2>
          <p>
            Дератизація — це комплекс заходів зі знищення або контролю
            чисельності щурів і мишей. Для кролівницького господарства важливо
            не лише прибрати помічених гризунів, а й позбавити їх доступу до
            кормів, води та місць укриття.
          </p>
          <div className="deratization-fact">
            <b>Основний ризик</b>
            <span>
              Гризуни забруднюють корми та поверхні виділеннями, пошкоджують
              запаси й можуть переносити збудників хвороб.
            </span>
          </div>
        </section>

        <section className="deratization-section">
          <div className="deratization-section-head">
            <span>01</span>
            <div>
              <small>Де перевіряти</small>
              <h2>Зони підвищеного ризику</h2>
            </div>
          </div>
          <div className="deratization-zone-list">
            {riskZones.map((item, index) => (
              <article className="deratization-zone" key={item.zone}>
                <div className="deratization-zone-index">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="deratization-zone-content">
                  <div className="deratization-zone-title">
                    <h3>{item.zone}</h3>
                    <span>{item.level}</span>
                  </div>
                  <p>{item.detail}</p>
                  <div className="deratization-check">
                    <b>Контроль:</b> {item.check}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="deratization-section">
          <div className="deratization-section-head">
            <span>02</span>
            <div>
              <small>Ознаки присутності</small>
              <h2>Як зрозуміти, що є гризуни</h2>
            </div>
          </div>
          <div className="deratization-evidence-grid">
            {evidence.map(([title, description]) => (
              <article key={title}>
                <span className="deratization-evidence-mark">↳</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="deratization-method-panel">
          <div className="deratization-section-head">
            <span>03</span>
            <div>
              <small>Послідовність дій</small>
              <h2>План дератизації господарства</h2>
            </div>
          </div>
          <div className="deratization-plan">
            {controlPlan.map(([title, description], index) => (
              <div className="deratization-plan-row" key={title}>
                <div className="deratization-plan-track">
                  <span>{index + 1}</span>
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="deratization-section deratization-trap-section">
          <div className="deratization-section-head">
            <span>04</span>
            <div>
              <small>Методи контролю</small>
              <h2>Що можна застосовувати</h2>
            </div>
          </div>
          <div className="deratization-methods">
            <article>
              <div className="deratization-method-icon">М</div>
              <h3>Механічні пастки</h3>
              <p>
                Можуть бути частиною контролю чисельності. Їх розміщують у
                місцях руху гризунів, у конструкціях або зонах, куди не мають
                доступу кролі, домашні тварини та діти. Пастки потрібно
                регулярно перевіряти.
              </p>
            </article>
            <article>
              <div className="deratization-method-icon">С</div>
              <h3>Захищені приманкові станції</h3>
              <p>
                Родентицидні приманки застосовують лише за інструкцією та в
                спеціальних закритих станціях, надійно закріплених і недоступних
                для кролів. Не розкладати отруту відкрито та не використовувати
                харчові ємності.
              </p>
            </article>
            <article>
              <div className="deratization-method-icon">П</div>
              <h3>Профілактика</h3>
              <p>
                Герметичне зберігання корму, прибирання розсипів, усунення щілин
                і захаращення — основа довготривалого контролю без постійного
                використання отрут.
              </p>
            </article>
          </div>
        </section>

        <section className="deratization-danger">
          <div className="deratization-danger-icon">!</div>
          <div>
            <h2>Родентициди потребують особливої обережності</h2>
            <p>
              Отруйні приманки можуть спричинити тяжке отруєння кролів,
              свійських тварин і людей. Не кладіть їх у клітках, на годівницях,
              біля поїлок або в місцях зберігання корму. Не використовуйте
              приманки без маркованої упаковки та інструкції. Якщо є ризик
              доступу тварини до отрути, негайно зверніться до ветеринарного
              лікаря.
            </p>
          </div>
        </section>

        <section className="deratization-section">
          <div className="deratization-section-head">
            <span>05</span>
            <div>
              <small>Поточний контроль</small>
              <h2>Журнал спостережень</h2>
            </div>
          </div>
          <p className="deratization-log-intro">
            Фіксація результатів допомагає зрозуміти, чи працюють профілактичні
            заходи та де гризуни з’являються найчастіше.
          </p>
          <div className="deratization-log-table-wrap">
            <table className="deratization-log-table">
              <thead>
                <tr>
                  <th>Що записати</th>
                  <th>Для чого це потрібно</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Дата огляду</td>
                  <td>Відстежувати регулярність перевірок.</td>
                </tr>
                <tr>
                  <td>Місце виявлення</td>
                  <td>Знайти проблемну ділянку або маршрут гризунів.</td>
                </tr>
                <tr>
                  <td>Ознаки присутності</td>
                  <td>Порівнювати кількість слідів, погризів і забруднень.</td>
                </tr>
                <tr>
                  <td>Вжиті заходи</td>
                  <td>
                    Розуміти, що саме було зроблено та де встановлено пастки.
                  </td>
                </tr>
                <tr>
                  <td>Результат повторного огляду</td>
                  <td>Оцінити ефективність і потребу в додаткових діях.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="deratization-bottom">
          <h2>Не плутайте санітарні заходи</h2>
          <div>
            <b>Дезінфекція</b>
            <span>спрямована на збудників інфекційних хвороб.</span>
          </div>
          <div>
            <b>Дезінсекція</b>
            <span>спрямована на комах та інших членистоногих.</span>
          </div>
          <div>
            <b>Дератизація</b>
            <span>спрямована на мишей і щурів.</span>
          </div>
        </section>

        <nav className="deratization-related">
          <span>Читайте також</span>
          <Link to="/disinfection">Дезінфекція</Link>
          <Link to="/disinsection">Дезінсекція</Link>
          <Link to="/biosecurity">Біобезпека та карантин</Link>
          <Link to="/parasites">Паразити</Link>
        </nav>
        <div className="deratization-footer">
          <Link to="/" className="deratization-home">
            ← На головну
          </Link>
          <ShareButton title="Дератизація у кролівництві" />
        </div>
      </div>
    </div>
  </main>
);

export default Deratization;
