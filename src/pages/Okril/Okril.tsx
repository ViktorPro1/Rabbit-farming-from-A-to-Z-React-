// 2026-12-13: узгоджено строки виходу кроленят із гнізда (13–18 день)
import { Link } from "react-router-dom";
import "./Okril.css";
import ShareButton from "../../components/ShareButton/ShareButton";

const developmentTable = [
  {
    age: "День 1–3",
    development: "Сліпі, голі, 40–80 г. Тільки молоко матері",
    action: "Перевірити наповненість шлунків, температуру гнізда",
  },
  {
    age: "День 5–7",
    development: "Вкриваються першим пухом",
    action: "Спокійний огляд гнізда",
  },
  {
    age: "День 10–12",
    development: "Відкриваються очі, починають повзати",
    action: "Профілактичний огляд",
  },
  {
    age: "День 13–18",
    development: "Починають виходити з гнізда, пробують сіно",
    action: "Забезпечити доступ до свіжого сіна, м'якої зелені",
  },
  {
    age: "День 20–22",
    development: "Активно їдять корм, але ще смокчуть",
    action: "Солікокс — курс 3 дні",
  },
  {
    age: "День 28–35",
    development: "Готові до відлучення за вагою та поведінкою",
    action: "Починати поступове відлучення",
  },
  {
    age: "6 тижнів",
    development: "Повністю самостійні у їжі",
    action: "Перше щеплення (міксоматоз)",
  },
  {
    age: "8–10 тижнів",
    development: "Розселення по окремих клітках",
    action: "Друге щеплення (ВГХК), визначення статі",
  },
];

const Okril = () => {
  return (
    <main className="okril-page">
      <div className="okril-header">
        <h1>Окріл та розмноження кроликів</h1>
        <p>
          Підготовка до злучки, вагітність, окріл, догляд за новонародженими
        </p>
      </div>

      <div className="okril-wrap">
        {/* ЗЛУЧКА */}
        <div className="okril-section-title">🐇 Підготовка до злучки</div>
        <div className="okril-grid">
          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">📋</span>
              <h3>Вік та готовність</h3>
            </div>
            <div className="okril-card-body">
              <p>
                <strong>Самка:</strong> перша злучка — не раніше 4–5 місяців для
                середніх порід, 6–7 місяців для великих (фландр, велетні).
                Злучка раніше строку — ризик ускладнень при окролі та втрати
                посліду.
              </p>
              <p>
                <strong>Самець:</strong> статева зрілість з 4–5 місяців. Для
                племінного використання — з 6 місяців. Один самець — не більше
                5–7 злучок на тиждень.
              </p>
              <p>
                <strong>Кондиція:</strong> обидва партнери повинні бути в
                робочій кондиції — не виснажені, не ожирілі. Ожиріння знижує
                запліднення та ускладнює окріл.
              </p>
            </div>
          </article>

          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">🔄</span>
              <h3>Як проводити злучку</h3>
            </div>
            <div className="okril-card-body">
              <p>
                <strong>Правило:</strong> самку підсаджують до самця — не
                навпаки. На чужій території самка агресивна і може покалічити
                самця.
              </p>
              <p>
                <strong>Процес:</strong> залишити разом на 15–30 хвилин.
                Нормальна злучка — самець падає набік після садки та видає
                характерний звук. Рекомендується контрольна злучка через 6–12
                годин.
              </p>
              <p>
                <strong>Фіксація:</strong> записати дату злучки — від неї
                рахують вагітність (28–32 дні) та готують маточник.
              </p>
              <div className="okril-alert ok">
                ✅ Одна результативна садка достатня. Тривале перебування разом
                не підвищує результат, але збільшує стрес.
              </div>
            </div>
          </article>

          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">🔍</span>
              <h3>Перевірка на тільність</h3>
            </div>
            <div className="okril-card-body">
              <p>
                <strong>Пальпація:</strong> на 12–14 день після злучки обережно
                промацують живіт самки — відчуваються округлі ущільнення
                розміром з волоський горіх. Потребує практики, щоб не сплутати з
                калом.
              </p>
              <p>
                <strong>Поведінкові ознаки:</strong> тільна самка стає
                спокійнішою або, навпаки, агресивною; починає будувати гніздо за
                3–5 днів до окролу; рве пух за 1–2 дні.
              </p>
              <p>
                <strong>Контрольна злучка:</strong> якщо самка агресивно
                відганяє самця — вона тільна. Якщо підпускає — злучка не
                відбулась.
              </p>
            </div>
          </article>
        </div>

        {/* ВАГІТНІСТЬ */}
        <div className="okril-section-title">🤰 Вагітність та підготовка</div>
        <section className="okril-infographic-section">
          <div className="okril-infographic-img-wrap">
            <div className="okril-infographic-text">
              <h2>Календар вагітності кролиці</h2>
            </div>
            <img
              src="/images/Anatomy_of_a_pregnant_rabbit.webp"
              alt="Анатомія вагітної кролиці"
              className="okril-infographic-img"
              loading="lazy"
            />
          </div>
        </section>
        <div className="okril-grid">
          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">📅</span>
              <h3>Строки та догляд</h3>
            </div>
            <div className="okril-card-body">
              <p>
                <strong>Тривалість вагітності:</strong> 28–32 дні (в середньому
                30–31 день). Окріл раніше 28-го дня — крільченята, як правило,
                нежиттєздатні. Пізніше 33-го — ризик мертвонародження.
              </p>
              <p>
                <strong>Годування під час вагітності:</strong> збільшити частку
                білка (люцерна, концентрати), необмежений доступ до сіна та
                свіжої води. За тиждень до окролу — злегка зменшити зернові, щоб
                уникнути занадто великих крільченят.
              </p>
              <p>
                <strong>Спокій:</strong> мінімум стресу, гучних звуків, нових
                тварин поряд. Не переміщати самку в останні 5 днів.
              </p>
            </div>
          </article>

          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">🏠</span>
              <h3>Маточник та гніздо</h3>
            </div>
            <div className="okril-card-body">
              <p>
                <strong>Маточник:</strong> встановити за 3–5 днів до очікуваного
                окролу. Розміри для середніх порід: 30×25×25 см. Для великих
                (фландр): 40×30×30 см.
              </p>
              <p>
                <strong>Підстилка в маточнику:</strong> суха солома або сіно —
                самка доробить сама. Не класти тирсу — дрібна фракція
                забивається в ніс крільченятам.
              </p>
              <p>
                <strong>Пух:</strong> самка рве пух із грудей та живота за 1–2
                дні до окролу. Якщо не рве — можна обережно підкласти трохи
                м'якої підстилки, але не примушувати.
              </p>
              <div className="okril-alert ok">
                ✅ Маточник має бути в темному, тихому куті клітки — подалі від
                годівниць та проходу.
              </div>
            </div>
          </article>

          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">⚠️</span>
              <h3>Тривожні ознаки</h3>
            </div>
            <div className="okril-card-body">
              <div className="okril-chip danger">Потребує уваги</div>
              <ul>
                <li>
                  Кров'янисті виділення до окролу — ризик викидня або
                  передчасного окролу
                </li>
                <li>Самка не їсть більше 12 год під час вагітності</li>
                <li>Здуття живота, апатія</li>
                <li>Окріл після 33-го дня — ризик мертвонародження</li>
                <li>Різке схуднення в другій половині вагітності</li>
              </ul>
              <div className="okril-alert danger">
                🚫 При будь-якому з цих симптомів — ветеринар.
              </div>
            </div>
          </article>
        </div>

        {/* ОКРІЛ */}
        <div className="okril-section-title">🌱 Процес окролу</div>
        <div className="okril-note">
          <h2>Як відбувається окріл</h2>
          <div className="okril-timeline">
            <div className="okril-tl-item">
              <strong>Коли:</strong> найчастіше вночі або рано вранці. Рідко
              вдень. Тривалість — від 15 до 60 хвилин.
            </div>
            <div className="okril-tl-item">
              <strong>Поведінка:</strong> самка неспокійна, копає підстилку,
              може відмовлятись від їжі за кілька годин до окролу. Це нормально
              — не втручатись.
            </div>
            <div className="okril-tl-item">
              <strong>Між крільченятами:</strong> інтервал між народженням
              крільченят — від 1 до 30 хвилин.
            </div>
            <div className="okril-tl-item">
              <strong>Процес:</strong> самка самостійно приймає крільченят,
              перегризає пуповину, облизує малюків. Це нормально — не
              втручатися.
            </div>
            <div className="okril-tl-item">
              <strong>Після окролу:</strong> самка з'їдає послід — це нормальна
              поведінка, не лякатися.
            </div>
            <div className="okril-tl-item">
              <strong>Через 30 хвилин:</strong> перевірити гніздо. Порахувати
              крільченят, видалити мертвих, перевірити чи всі в гнізді.
            </div>
          </div>
          <div className="okril-alert ok">
            ✅ Перевірку гнізда проводьте рукавичками або після того, як натерли
            руки підстилкою з гнізда — щоб не залишати свій запах.
          </div>
          <div className="okril-alert warn">
            ⚠️ Якщо самка нервова — дайте їй заспокоїтися 2–3 год після окролу
            перед перевіркою.
          </div>
        </div>

        {/* НОВОНАРОДЖЕНІ */}
        <div className="okril-section-title">🍼 Догляд за новонародженими</div>
        <div className="okril-grid">
          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">🌡️</span>
              <h3>Перші дні — тепло та молоко</h3>
            </div>
            <div className="okril-card-body">
              <p>
                Новонароджені сліпі, без шерсті, повністю залежні від матері.
                Самка годує 1–2 рази на добу — найчастіше вночі. Це нормально —
                не думайте, що вона кинула малюків.
              </p>
              <ul>
                <li>
                  Температура в гнізді: 30–32°C — забезпечується пухом самки
                </li>
                <li>
                  Перевіряти наповненість шлунків крільченят (злегка опуклі
                  животики = нагодовані)
                </li>
                <li>Зморщені, холодні крільченята = самка не годує</li>
              </ul>
              <div className="okril-alert ok">
                ✅ Якщо крільченята теплі та мають округлі животики — самка
                годує, навіть якщо ви не бачите цього процесу.
              </div>
            </div>
          </article>

          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">🤱</span>
              <h3>Якщо самка не годує</h3>
            </div>
            <div className="okril-card-body">
              <div className="okril-chip warn">Критично в перші 48 год</div>
              <p>
                <strong>Причини відмови:</strong> мастит, стрес, відсутність
                молока, агресивність самки до посліду, надто велика різниця
                температур.
              </p>
              <p>
                <strong>Що робити:</strong>
              </p>
              <ul>
                <li>
                  Спробувати підкласти самку примусово — тримати над гніздом,
                  щоб крільченята смоктали
                </li>
                <li>Переконатися що залози не тверді і не гарячі (мастит)</li>
                <li>
                  Якщо молока немає — штучне вигодовування: козяче молоко +
                  вершки 1:1, шприц 1 мл кожні 2–3 год
                </li>
                <li>Ветеринарна консультація</li>
              </ul>
            </div>
          </article>

          <article className="okril-card">
            <div className="okril-card-header">
              <span className="okril-icon">💉</span>
              <h3>Профілактика молодняку</h3>
            </div>
            <div className="okril-card-body">
              <p>Схема профілактики:</p>
              <ul>
                <li>
                  <strong>День 20–22:</strong> Солікокс — 2 мл в перший день, 3
                  мл другий, 4 мл третій. Кожному в рот шприцом.
                </li>
                <li>
                  <strong>Через 4 тижні:</strong> перевірка шерсті та вух на
                  паразитів
                </li>
                <li>
                  <strong>6 тижнів:</strong> перше щеплення від міксоматозу
                </li>
                <li>
                  <strong>9–10 тижнів:</strong> щеплення від ВГХК
                </li>
              </ul>
              <div className="okril-alert ok">
                ✅ Профілактика кокцидіозу з 20-го дня різко знижує смертність
                молодняку у 3–8 тижнів.
              </div>
            </div>
          </article>
        </div>

        {/* ТАБЛИЦЯ РОЗВИТКУ */}
        <div className="okril-section-title">
          📊 Таблиця розвитку крільченят
        </div>
        <div className="okril-note" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table className="okril-table">
              <thead>
                <tr>
                  <th>Вік</th>
                  <th>Розвиток</th>
                  <th>Дії господаря</th>
                </tr>
              </thead>
              <tbody>
                {developmentTable.map((row) => (
                  <tr key={row.age}>
                    <td>
                      <strong>{row.age}</strong>
                    </td>
                    <td>{row.development}</td>
                    <td>{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ПСЕВДОВАГІТНІСТЬ */}
        <div className="okril-section-title">🔄 Псевдовагітність</div>
        <div className="okril-note">
          <h2>Що це та чому виникає</h2>
          <p>
            Псевдовагітність (несправжня вагітність) — стан, при якому самка
            поводиться як вагітна: будує гніздо, рве пух, стає агресивною — але
            крільченят немає. Виникає через стимуляцію без запліднення
            (безплідна злучка, стрибок самки на самку, надмірна стимуляція).
          </p>
          <p>
            <strong>Тривалість:</strong> 16–18 днів після стимуляції.
          </p>
          <p>
            <strong>Що робити:</strong> не заважати, не намагатися знову
            спарювати в цей час. Після закінчення псевдовагітності самка
            повернеться до нормального стану і буде готова до справжньої злучки.
          </p>
          <div className="okril-alert ok">
            ✅ Псевдовагітність — нормальне явище, не є хворобою. Часті
            повторення можуть свідчити про гормональний дисбаланс — варто
            проконсультуватися з ветеринаром.
          </div>
        </div>

        {/* КАНІБАЛІЗМ */}
        <div className="okril-section-title">
          ⚠️ Канібалізм — причини та профілактика
        </div>
        <div className="okril-note">
          <h2 style={{ color: "#c62828" }}>
            Тема, про яку мовчать — але яка трапляється
          </h2>
          <p>
            Канібалізм у кроликів — з'їдання або вбивство крільченят самкою. Для
            господарів-початківців це шок, але розуміння причин дозволяє
            запобігти повторенню.
          </p>
          <p>
            <strong>Причини:</strong>
          </p>
          <ul>
            <li>
              <strong>Стрес</strong> — шум, яскраве світло, чужі запахи, часте
              втручання в гніздо одразу після окролу
            </li>
            <li>
              <strong>Дефіцит води або білка</strong> — самка їсть послід і
              мертвих крільченят інстинктивно; при нестачі поживних речовин це
              переходить на живих
            </li>
            <li>
              <strong>Хвороба крільченяти</strong> — самка відчуває слабке
              крільча та усуває його з посліду
            </li>
            <li>
              <strong>Перший окріл</strong> — недосвідчена самка, гормональний
              стрес
            </li>
            <li>
              <strong>Надто мало простору</strong> — самці або інші тварини
              поряд
            </li>
          </ul>
          <p>
            <strong>Профілактика:</strong>
          </p>
          <ul>
            <li>Тиша та мінімальне втручання в перші 48 год після окролу</li>
            <li>Вода без обмежень — особливо після окролу</li>
            <li>Збільшена норма білка за тиждень до і після окролу</li>
            <li>Перевірка гнізда — рукавички або руки натерті підстилкою</li>
            <li>Не тримати самця поряд із самкою після окролу</li>
          </ul>
          <div className="okril-alert warn">
            ⚠️ Самка, що з'їла послід один раз через стрес — не обов'язково
            повторить це. Усуньте причину стресу і дайте другий шанс.
          </div>
        </div>

        {/* ВІДЛУЧЕННЯ */}
        <div className="okril-section-title">🔀 Відлучення молодняку</div>
        <div className="okril-note">
          <h2>Як правильно відлучити</h2>
          <ul>
            <li>
              <strong>Оптимальний вік:</strong> 28–35 днів. Раніше — ризик для
              шлунку; пізніше — стрес для самки.
            </li>
            <li>
              <strong>Відлучають самку від крільченят</strong> — не навпаки.
              Крільченята залишаються у знайомій клітці.
            </li>
            <li>
              Молодняк тримають разом ще 2–4 тижні після відлучення — так менше
              стресу.
            </li>
            <li>
              На 8–10 тижнях — розселити самців окремо від самок, щоб уникнути
              ранніх злучок між братами та сестрами.
            </li>
            <li>
              При відлученні можна додати{" "}
              <strong>молочну кислоту у воду (1 мл на 1 л) на 5–7 днів</strong>{" "}
              — знижує стрес та підтримує травлення.
            </li>
          </ul>
          <div className="okril-alert ok">
            ✅ Після відлучення самка повинна відпочити мінімум 14 днів перед
            наступною злучкою.
          </div>
        </div>

        <section className="okril-related-section">
          <div className="okril-container">
            <h3 className="okril-related-title">Читайте також</h3>
            <div className="okril-related-grid">
              <Link to="/mating-behavior" className="okril-related-link">
                🐇 Поведінка при злучці
              </Link>
              <Link to="/false-pregnancy" className="okril-related-link">
                🥚 Хибна вагітність
              </Link>
              <Link to="/doe-preparation" className="okril-related-link">
                ♀️ Підготовка самки
              </Link>
              <Link to="/weaning" className="okril-related-link">
                🔀 Відлучення молодняку
              </Link>
              <Link to="/artificial-feeding" className="okril-related-link">
                🍼 Штучне вигодовування
              </Link>
            </div>
          </div>
        </section>

        <div className="okril-back">
          <Link to="/" className="okril-back-btn">
            ⬅ На головну
          </Link>
          <ShareButton title="Назва цієї сторінки" />
        </div>
      </div>
    </main>
  );
};

export default Okril;
