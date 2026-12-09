import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import type { InviteCode } from "../../types";
import "./CertificateSection.css";

type Months = 1 | 3 | 6;

const MONTHS: Months[] = [1, 3, 6];

const WIDTH = 1200;
const HEIGHT = 850;
const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

const PLATFORM_URL = "https://rabbit-farming-from-a-to-z-react.vercel.app";

function termLabel(m: Months): string {
  if (m === 1) return "1 місяць";
  if (m === 3) return "3 місяці";
  return "6 місяців";
}

interface CertificateData {
  months: Months;
  code: string;
  occasion: string;
  forName: string;
  fromName: string;
}

// Малює текст по центру з розрідженням літер
function drawSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number,
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total =
    widths.reduce((sum, w) => sum + w, 0) + spacing * (chars.length - 1);

  let x = cx - total / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = "left";

  chars.forEach((ch, i) => {
    ctx.fillText(ch, x, y);
    x += widths[i] + spacing;
  });

  ctx.textAlign = prevAlign;
}

// Розбиває текст на рядки за шириною
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;

    if (ctx.measureText(test).width <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
  }

  if (line) lines.push(line);

  return lines.slice(0, maxLines);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Зміна 2026-12-06: малює кролика з морквинкою (сидить, вигляд спереду).
// (x, y) — центр точки опори, тобто низу кролика; висота приблизно 370 px,
// ширина близько 200 px. Кольори з палітри сертифіката. Нічого не видалено.
function drawRabbit(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const fur = "#dcd7ca";
  const furDark = "#a9a392";
  const belly = "#f8f4ea";
  const pink = "#f2b3b3";

  const oval = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string,
    stroke?: string,
    rotation = 0,
  ) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };

  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Тінь на землі
  oval(0, -4, 96, 12, "rgba(31, 66, 8, 0.14)");

  // Вуха (позаду голови)
  oval(-36, -300, 22, 68, fur, furDark, -0.16);
  oval(36, -300, 22, 68, fur, furDark, 0.16);
  oval(-36, -298, 10, 50, pink, undefined, -0.16);
  oval(36, -298, 10, 50, pink, undefined, 0.16);

  // Тулуб і живіт
  oval(0, -96, 80, 94, fur, furDark);
  oval(0, -84, 48, 64, belly);

  // Задні лапи
  oval(-52, -22, 36, 19, fur, furDark);
  oval(52, -22, 36, 19, fur, furDark);

  // Голова
  oval(0, -212, 68, 60, fur, furDark);

  // Щічки
  oval(-44, -198, 11, 8, "rgba(240, 140, 140, 0.35)");
  oval(44, -198, 11, 8, "rgba(240, 140, 140, 0.35)");

  // Очі з відблисками
  oval(-26, -222, 7, 9, "#2b2b2b");
  oval(26, -222, 7, 9, "#2b2b2b");
  oval(-24, -225, 2.6, 2.6, "#ffffff");
  oval(28, -225, 2.6, 2.6, "#ffffff");

  // Носик і ротик
  oval(0, -200, 8, 6, "#e48a8a");
  ctx.strokeStyle = "#7a6f5f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -194);
  ctx.lineTo(0, -188);
  ctx.moveTo(0, -188);
  ctx.quadraticCurveTo(-8, -180, -15, -186);
  ctx.moveTo(0, -188);
  ctx.quadraticCurveTo(8, -180, 15, -186);
  ctx.stroke();

  // Вусики
  ctx.strokeStyle = "rgba(100, 94, 78, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  [-1, 1].forEach((side) => {
    ctx.moveTo(side * 40, -200);
    ctx.lineTo(side * 92, -210);
    ctx.moveTo(side * 40, -194);
    ctx.lineTo(side * 94, -194);
    ctx.moveTo(side * 40, -188);
    ctx.lineTo(side * 90, -178);
  });
  ctx.stroke();

  // Морквинка (під невеликим кутом, листя ліворуч)
  ctx.save();
  ctx.translate(8, -112);
  ctx.rotate(0.32);

  // Листя
  const leaf = (rot: number, color: string) => {
    ctx.save();
    ctx.translate(-56, -2);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(-22, 0, 28, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  };
  leaf(-0.55, "#4e8f1c");
  leaf(0.5, "#3b6d11");
  leaf(0, "#5da224");

  // Корінь
  ctx.beginPath();
  ctx.moveTo(-54, -18);
  ctx.bezierCurveTo(-64, -10, -64, 10, -54, 18);
  ctx.lineTo(70, 3);
  ctx.quadraticCurveTo(76, 0, 70, -3);
  ctx.closePath();
  ctx.fillStyle = "#ee8a2b";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#c96a14";
  ctx.stroke();

  // Борозенки
  ctx.strokeStyle = "#c96a14";
  ctx.lineWidth = 2;
  ctx.beginPath();
  [
    [-24, -8, -14, -2],
    [8, -6, 18, 1],
    [38, -3, 46, 2],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  });
  ctx.stroke();
  ctx.restore();

  // Передні лапки, що тримають морквинку
  oval(-18, -118, 17, 13, fur, furDark, -0.3);
  oval(24, -102, 17, 13, fur, furDark, -0.3);

  ctx.restore();
}

function drawCertificate(
  canvas: HTMLCanvasElement,
  data: CertificateData,
  qrCanvas?: HTMLCanvasElement,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const cx = WIDTH / 2;

  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  // Золота рамка
  const gold = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gold.addColorStop(0, "#c9a227");
  gold.addColorStop(0.45, "#f3e6b3");
  gold.addColorStop(1, "#b8901c");

  roundRect(ctx, 0, 0, WIDTH, HEIGHT, 44);
  ctx.fillStyle = gold;
  ctx.fill();

  // Зеленкуватий «папір»
  roundRect(ctx, 26, 26, WIDTH - 52, HEIGHT - 52, 30);
  ctx.fillStyle = "#f6f9e8";
  ctx.fill();

  const glow = ctx.createRadialGradient(cx, 26, 0, cx, 26, 520);
  glow.addColorStop(0, "rgba(255, 250, 220, 0.95)");
  glow.addColorStop(1, "rgba(255, 250, 220, 0)");

  ctx.fillStyle = glow;
  ctx.fill();

  // Пунктирна внутрішня лінія
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#a8861d";

  roundRect(ctx, 54, 54, WIDTH - 108, HEIGHT - 108, 22);
  ctx.stroke();
  ctx.restore();

  // Кролик з морквинкою ліворуч
  drawRabbit(ctx, 178, 776);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Заголовок
  ctx.fillStyle = "#8f6f12";
  ctx.font = `600 26px ${FONT}`;
  drawSpaced(ctx, "ПОДАРУНКОВИЙ СЕРТИФІКАТ", cx, 140, 7);

  ctx.fillStyle = "#1f4208";
  ctx.font = `700 60px ${FONT}`;
  ctx.fillText("Кролівництво від А до Я", cx, 214);

  // Золотий розділювач з ромбом
  ctx.strokeStyle = "#b8901c";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(cx - 170, 252);
  ctx.lineTo(cx - 22, 252);
  ctx.moveTo(cx + 22, 252);
  ctx.lineTo(cx + 170, 252);
  ctx.stroke();

  ctx.fillStyle = "#b8901c";
  ctx.beginPath();
  ctx.moveTo(cx, 242);
  ctx.lineTo(cx + 10, 252);
  ctx.lineTo(cx, 262);
  ctx.lineTo(cx - 10, 252);
  ctx.closePath();
  ctx.fill();

  // Нижня частина сертифіката
  ctx.font = `italic 44px ${FONT}`;

  const occasionLines = data.occasion
    ? wrapText(ctx, data.occasion, 880, 2)
    : [];

  const flowHeight =
    (occasionLines.length ? occasionLines.length * 56 + 8 : 0) +
    (data.forName ? 62 : 0) +
    46 +
    150 +
    (data.fromName ? 62 : 0);

  const areaTop = 270;
  const areaBottom = HEIGHT - 54;
  const visualHeight = 40 + flowHeight;

  let y = areaTop + (areaBottom - areaTop - visualHeight) / 2 + 40;

  // Нагода
  if (data.occasion) {
    ctx.fillStyle = "#3b6d11";
    ctx.font = `italic 44px ${FONT}`;

    occasionLines.forEach((line) => {
      ctx.fillText(line, cx, y);
      y += 56;
    });

    y += 8;
  }

  // Для кого
  if (data.forName) {
    ctx.fillStyle = "#1f4208";
    ctx.font = `600 38px ${FONT}`;
    ctx.fillText(`Для: ${data.forName}`, cx, y);
    y += 62;
  }

  // Термін
  ctx.fillStyle = "#1f4208";
  ctx.font = `34px ${FONT}`;

  ctx.fillText(
    `Доступ до кабінету обліку на ${termLabel(data.months)}`,
    cx,
    y + 6,
  );

  y += 46;

  // Блок з кодом
  const boxW = 560;
  const boxH = 150;
  const boxX = cx - boxW / 2;

  roundRect(ctx, boxX, y, boxW, boxH, 24);

  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = "#b8901c";
  ctx.stroke();

  ctx.fillStyle = "#8f6f12";
  ctx.font = `600 22px ${FONT}`;

  drawSpaced(ctx, "ІНВАЙТ-КОД", cx, y + 42, 5);

  ctx.fillStyle = "#1f4208";

  let codeSize = 66;

  const codeFont = (size: number) =>
    `700 ${size}px ui-monospace, Menlo, Consolas, monospace`;

  ctx.font = codeFont(codeSize);

  while (ctx.measureText(data.code).width > boxW - 70 && codeSize > 28) {
    codeSize -= 2;
    ctx.font = codeFont(codeSize);
  }

  ctx.fillText(data.code || "XXXX-XXXX", cx, y + 112);

  y += boxH + 62;

  // Від кого
  if (data.fromName) {
    ctx.fillStyle = "#1f4208";
    ctx.font = `600 36px ${FONT}`;
    ctx.fillText(`Від: ${data.fromName}`, cx, y);
  }

  // QR-код та напис «Платформа» у нижньому правому куті
  if (qrCanvas) {
    const qrSize = 120;
    const qrX = WIDTH - 200;
    const qrY = 615;

    // Білий фон для кращого сканування
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(qrX - 8, qrY - 8, qrSize + 16, qrSize + 16);

    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

    // Напис під QR-кодом
    ctx.fillStyle = "#1f4208";
    ctx.font = `600 20px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("Платформа", qrX + qrSize / 2, qrY + qrSize + 30);
  }
}

// Ім'я файлу лише з літер, цифр, дефіса й підкреслення
function safeFileName(code: string): string {
  const clean = code.replace(/[^A-Za-z0-9А-Яа-яІіЇїЄєҐґ_-]/g, "");
  return `certificate-${clean || "code"}.png`;
}

interface Props {
  codes: InviteCode[];
}

export function CertificateSection({ codes }: Props) {
  const [months, setMonths] = useState<Months>(3);
  const [code, setCode] = useState("");
  const [occasion, setOccasion] = useState("");
  const [forName, setForName] = useState("");
  const [fromName, setFromName] = useState("");
  const [open, setOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const freeCodes = codes.filter((c) => !c.is_used);
  const cleanCode = code.trim().toUpperCase();

  useEffect(() => {
    if (!canvasRef.current) return;

    const qrCanvas = qrRef.current?.querySelector("canvas");

    drawCertificate(
      canvasRef.current,
      {
        months,
        code: cleanCode,
        occasion: occasion.trim(),
        forName: forName.trim(),
        fromName: fromName.trim(),
      },
      qrCanvas ?? undefined,
    );
  }, [months, cleanCode, occasion, forName, fromName]);

  function handleDownload() {
    const canvas = canvasRef.current;

    if (!canvas || !cleanCode) return;

    canvas.toBlob((blob) => {
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download = safeFileName(cleanCode);

      document.body.appendChild(a);
      a.click();
      a.remove();

      URL.revokeObjectURL(url);
    }, "image/png");
  }

  return (
    <div
      className={`admin-section cert-section ${
        open ? "cert-section--open" : ""
      }`}
    >
      <h2>
        <button
          type="button"
          className="cert-toggle"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="cert-body"
        >
          <span>Подарунковий сертифікат</span>

          <span className="cert-chevron" aria-hidden="true">
            ▾
          </span>
        </button>
      </h2>

      <div id="cert-body" className="cert-body" hidden={!open}>
        <div className="cert-form">
          <div className="cert-field">
            <span className="cert-label" id="cert-term-label">
              Термін
            </span>

            <div
              className="cert-terms"
              role="group"
              aria-labelledby="cert-term-label"
            >
              {MONTHS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`cert-term ${
                    m === months ? "cert-term--active" : ""
                  }`}
                  aria-pressed={m === months}
                  onClick={() => setMonths(m)}
                >
                  {termLabel(m)}
                </button>
              ))}
            </div>
          </div>

          <div className="cert-field">
            <label className="cert-label" htmlFor="cert-code">
              Інвайт-код
            </label>

            <input
              id="cert-code"
              name="certCode"
              className="cert-input cert-input--code"
              placeholder="Код з блоку «Інвайт коди»"
              list="cert-free-codes"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              autoComplete="off"
            />

            <datalist id="cert-free-codes">
              {freeCodes.map((c) => (
                <option key={c.id} value={c.code} />
              ))}
            </datalist>

            <span className="cert-hint">
              Вільних кодів у списку підказок: {freeCodes.length}
            </span>
          </div>

          <div className="cert-field">
            <label className="cert-label" htmlFor="cert-occasion">
              Нагода (за бажанням)
            </label>

            <input
              id="cert-occasion"
              name="certOccasion"
              className="cert-input"
              placeholder="Наприклад: З днем народження!"
              maxLength={70}
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            />
          </div>

          <div className="cert-row">
            <div className="cert-field">
              <label className="cert-label" htmlFor="cert-for">
                Для кого (за бажанням)
              </label>

              <input
                id="cert-for"
                name="certFor"
                className="cert-input"
                maxLength={40}
                value={forName}
                onChange={(e) => setForName(e.target.value)}
              />
            </div>

            <div className="cert-field">
              <label className="cert-label" htmlFor="cert-from">
                Від кого (за бажанням)
              </label>

              <input
                id="cert-from"
                name="certFrom"
                className="cert-input"
                maxLength={40}
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Прихований QR-код для перенесення на основний Canvas */}
        <div
          ref={qrRef}
          style={{
            position: "absolute",
            left: "-9999px",
            top: 0,
          }}
          aria-hidden="true"
        >
          <QRCodeCanvas
            value={PLATFORM_URL}
            size={120}
            level="H"
            includeMargin
          />
        </div>

        <canvas
          ref={canvasRef}
          className="cert-canvas"
          aria-label="Попередній перегляд сертифіката"
        />

        <button
          type="button"
          className="cert-download"
          onClick={handleDownload}
          disabled={!cleanCode}
        >
          Завантажити PNG
        </button>

        {!cleanCode && (
          <p className="cert-hint">Введіть код, щоб завантажити сертифікат.</p>
        )}
      </div>
    </div>
  );
}
