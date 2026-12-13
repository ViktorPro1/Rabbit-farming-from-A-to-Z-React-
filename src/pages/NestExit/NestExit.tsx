import { Link } from "react-router-dom";
import ShareButton from "../../components/ShareButton/ShareButton";
import "./NestExit.css";

const DAYS = [
  { day: "1–9", title: "Сидять у гнізді", text: "Голі, потім у пушку, із закритими очима. Самка годує 1–2 рази на добу, усього кілька хвилин." },
  { day: "10–12", title: "Відкриваються очі", text: "Починають повзати гніздом. Оглядайте, чи чисті очі та чи не злиплися повіки." },
  { day: "13–18", title: "Перші вилазки", text: "Найсміливіші визирають і вибираються з маточника. Уже пробують сіно." },
  { day: "18–21", title: "Виходять усі", text: "Більше часу проводять у клітці та їдять твердий корм, але ще ссуть." },
];

const EARLY = [
  { sign: "Животики запалі, шкіра в зморшках, пищать", cause: "Мало молока", act: "Перевірте самку: чи їсть, чи п'є, чи не тверді й гарячі соски. За великого окролу частину кроленят підсадіть іншій самці." },
  { sign: "Розповзлися по кутах гнізда, дихають часто", cause: "Жарко", act: "Заберіть частину пуху, перенесіть маточник у затінок, дайте приплив повітря без протягу." },
  { sign: "Збилися в купу, холодні, лізуть одне під одне", cause: "Холодно", act: "Додайте сухої підстилки й пуху, утепліть маточник." },
  { sign: "У гнізді мокро або брудно", cause: "Сирість", act: "Замініть мокру підстилку, чистий пух самки поверніть на місце." },
];

const AFTER = [
  { title: "Вода", text: "Чиста вода має бути доступна постійно. Напувалку опустіть так, щоб малі дотягнулися." },
  { title: "Корм", text: "Сухе сіно і той самий комбікорм, що їсть самка. Різко нічого не міняйте." },
  { title: "Підлога", text: "На сітку покладіть дощечку чи солому, щоб лапки не провалювалися, особливо взимку." },
  { title: "Маточник", text: "Зазвичай забирають приблизно на 20-й день. У мороз можна залишити довше, якщо він сухий і чистий." },
];

const RELATED = [
  { to: "/okril", label: "Окріл" },
  { to: "/winter-litter", label: "Зимовий окріл" },
  { to: "/weaning", label: "Відлучення" },
];

function Nest({ count, label, note }: { count: number; label: string; note: string }) {
  return (
    <div className="nx-nest">
      <div className="nx-bowl" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="nx-kit" />
        ))}
      </div>
      <h3>{label}</h3>
      <p>{note}</p>
    </div>
  );
}

export default function NestExit() {
  return (
    <main className="nx-page">
      <header className="nx-hero">
        <p className="nx-eyebrow">Від гнізда до клітки</p>
        <h1>Коли кроленята вилазять із гнізда</h1>
        <p className="nx-lead">
          Зазвичай перші вибираються на <strong>13–18-й день</strong>, а ближче
          до трьох тижнів виходять усі.
        </p>
      </header>

      <div className="nx-wrap">
        <section>
          <h2>Шлях по днях</h2>
          <ol className="nx-path">
            {DAYS.map((d) => (
              <li key={d.day}>
                <span className="nx-day">
                  {d.day}
                  <small>день</small>
                </span>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </li>
            ))}
          </ol>
          <p className="nx-small">Строки орієнтовні: залежать від породи, молока самки та погоди.</p>
        </section>

        <section>
          <h2>Великий чи малий окріл: хто раніше</h2>
          <div className="nx-compare">
            <Nest count={10} label="Багато кроленят" note="Кожному дістається менше молока. Голодні раніше починають шукати їжу, тож часто вилазять раніше." />
            <Nest count={4} label="Мало кроленят" note="Молока кожному більше, вони ситі й зазвичай довше сидять у теплі." />
          </div>
          <p className="nx-note">
            Це ймовірна закономірність, а не правило: прямих досліджень саме про
            день виходу мало. Вирішує не лише кількість, а чи вистачає молока.
            Десять кроленят у молочної самки можуть сидіти довше, ніж шість у
            маломолочної.
          </p>
        </section>

        <section>
          <h2>Як зрозуміти, чи вони ситі</h2>
          <div className="nx-two">
            <div className="nx-box nx-good">
              <h3>Добре</h3>
              <p>Животики круглі, шкіра гладенька, лежать спокійно купкою, щодня помітно ростуть.</p>
            </div>
            <div className="nx-box nx-bad">
              <h3>Тривожно</h3>
              <p>Животики запалі, шкіра зморшкувата, пищать і метушаться, одні помітно менші за інших.</p>
            </div>
          </div>
        </section>

        <section>
          <h2>Вилізли раніше 12-го дня</h2>
          <p>Це рано. Знайдіть причину за ознаками.</p>
          <div className="nx-causes">
            {EARLY.map((e) => (
              <details key={e.cause}>
                <summary>
                  <span className="nx-tag">{e.cause}</span>
                  {e.sign}
                </summary>
                <p>{e.act}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="nx-rescue">
          <h2>Одне кроленя опинилося поза гніздом</h2>
          <p>
            Маленьке кроленя могла витягнути самка на соску. Саме назад вона його
            не понесе.
          </p>
          <ol>
            <li>Візьміть кроленя чистими руками, натертими підстилкою з гнізда.</li>
            <li>Якщо холодне, поступово зігрійте в долонях. Не кладіть на гарячу грілку і не мочіть.</li>
            <li>Коли стане теплим і рухливим, покладіть до інших і прикрийте пухом.</li>
            <li>Наступного ранку перевірте, чи повний животик.</li>
          </ol>
        </section>

        <section>
          <h2>Коли вже вилізли</h2>
          <div className="nx-after">
            {AFTER.map((a) => (
              <div key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </section>

        <nav className="nx-related" aria-label="Читайте також">
          {RELATED.map((r) => (
            <Link key={r.to} to={r.to}>
              {r.label}
            </Link>
          ))}
        </nav>

        <div className="nx-footer">
          <Link to="/" className="nx-back">
            На головну
          </Link>
          <ShareButton title="Коли кроленята вилазять із гнізда" />
        </div>
      </div>
    </main>
  );
}
