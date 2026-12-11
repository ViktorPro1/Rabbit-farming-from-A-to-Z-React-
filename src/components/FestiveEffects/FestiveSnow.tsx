// Додано: сніг на весь екран для новорічних свят (canvas, не блокує кліки).
// Додано: замет лежить на нижньому краї сторінки (у футері) і прокручується
// разом із нею. Сніжинки осідають на ньому, він повільно росте до невеликої
// висоти і далі не збільшується. Поки низ сторінки поза екраном, сніжинки
// все одно «падають» на футер за кадром, тож замет уже готовий, коли до нього долистають.
import { useEffect, useRef, useState } from "react";
import "./FestiveEffects.css";

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
};

// Додано: налаштування замету
const COL = 4; // ширина однієї колонки замету, px
const MAX_H = 16; // максимальна висота замету, px

function prefersReducedMotion(): boolean {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
  );
}

export default function FestiveSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Для людей, які вимкнули анімації в системі, сніг не показуємо
  const [reduceMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let flakes: Flake[] = [];

    // Додано: висота замету по колонках і межа для кожної колонки
    // (межа хвиляста, щоб верх замету не був рівним)
    let cols = 0;
    let pile = new Float32Array(0);
    let caps = new Float32Array(0);
    let hasPile = false;
    // Додано: де зараз низ сторінки відносно верху екрана (px)
    let base = 0;
    const updateBase = () => {
      base = document.documentElement.scrollHeight - window.scrollY;
    };

    const buildPile = () => {
      cols = Math.ceil(w / COL) + 1;
      pile = new Float32Array(cols);
      caps = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        caps[i] =
          MAX_H * (0.7 + 0.3 * Math.sin(i * 0.11 + 1) * Math.sin(i * 0.043));
      }
      hasPile = false;
    };

    const colOf = (x: number) =>
      Math.min(cols - 1, Math.max(0, Math.floor(x / COL)));

    // Додано: сніжинка осіла — піднімаємо замет у її колонці та сусідніх
    const addSnow = (x: number, r: number) => {
      const c = colOf(x);
      const amount = r * 0.8;
      for (let d = -2; d <= 2; d++) {
        const i = c + d;
        if (i < 0 || i >= cols) continue;
        const k = d === 0 ? 1 : Math.abs(d) === 1 ? 0.6 : 0.3;
        pile[i] = Math.min(caps[i], pile[i] + amount * k);
      }
      hasPile = true;
    };

    const make = (randomY: boolean): Flake => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: Math.random() * 2.5 + 1,
      speed: Math.random() + 0.5,
      drift: Math.random() * 0.6 - 0.3,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const prevW = w;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const n = Math.min(150, Math.floor(w / 10));
      flakes = Array.from({ length: n }, () => make(true));
      // Додано: замет перебудовуємо лише при зміні ширини (на телефоні
      // зміна висоти через адресний рядок не повинна його скидати)
      if (w !== prevW) buildPile();
    };

    const step = () => {
      for (const f of flakes) {
        f.y += f.speed;
        f.phase += 0.02;
        f.x += f.drift + Math.sin(f.phase) * 0.4;
        if (f.y > h + 10) Object.assign(f, make(false));
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;
        // Додано: долетіла до замету — осідає і з'являється нова згори.
        // Низ сторінки на екрані: торкається верху замету. Поза екраном:
        // осідає, діставши нижнього краю екрана (замет там не видно)
        const landed =
          base > h ? f.y + f.r >= h : f.y + f.r >= base - pile[colOf(f.x)];
        if (landed) {
          addSnow(f.x, f.r);
          Object.assign(f, make(false));
        }
      }
    };

    // Додано: шлях верхнього краю замету зі згладжуванням сусідніх колонок
    const traceDrift = (closed: boolean) => {
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const a = pile[Math.max(0, i - 1)];
        const b = pile[i];
        const c = pile[Math.min(cols - 1, i + 1)];
        const y = base - (a + 2 * b + c) / 4;
        if (i === 0) {
          if (closed) {
            ctx.moveTo(0, base);
            ctx.lineTo(0, y);
          } else {
            ctx.moveTo(0, y);
          }
        } else {
          ctx.lineTo(i * COL, y);
        }
      }
      if (closed) {
        ctx.lineTo(w, base);
        ctx.closePath();
      }
    };

    const drawDrift = () => {
      // Низ сторінки ще не в полі зору — малювати нічого
      if (!hasPile || base - MAX_H > h) return;
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      traceDrift(true);
      ctx.fill();
      // Той самий м'який сіро-блакитний контур, що й у сніжинок,
      // щоб замет був видний на світлому фоні
      ctx.strokeStyle = "rgba(110, 140, 170, 0.35)";
      ctx.lineWidth = 1.5;
      traceDrift(false);
      ctx.stroke();
    };

    // Два проходи (один fill на прохід): м'який сіро-блакитний контур,
    // щоб сніжинки були видні й на світлому (кремовому) фоні, потім біле ядро
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(110, 140, 170, 0.35)";
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x + f.r + 1, f.y);
        ctx.arc(f.x, f.y, f.r + 1, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
      drawDrift();
    };

    const tick = () => {
      updateBase();
      step();
      draw();
      raf = requestAnimationFrame(tick);
    };

    // У фоновій вкладці анімацію зупиняємо, щоб не витрачати батарею
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) tick();
    };

    resize();
    tick();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return <canvas ref={canvasRef} className="festive-snow" aria-hidden="true" />;
}
