// Спільне з'єднання з Gmail для всіх функцій Cloudflare.
// 2026-12-28: замінено node:tls (connect + custom getSocket у nodemailer) на нативний cloudflare:sockets,
// бо в Cloudflare Pages node:tls зависав без жодної події (connect/secureConnect/error/close).
// nodemailer залишено лише в режимі streamTransport для коректної збірки MIME-листа (кирилиця, HTML, заголовки, Message-ID).
import { connect } from 'cloudflare:sockets';
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import nodemailer from 'nodemailer';

export const FROM_ADDRESS = `"Кролівництво від А до Я" <${process.env.GMAIL_USER}>`;

const SMTP_HOST = 'smtp.gmail.com';
const SMTP_PORT = 465;

// Збирає готове MIME-повідомлення в пам'яті без відкриття мережевих сокетів.
const mimeBuilder = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
    newline: 'windows',
});

type SmtpMailOptions = Parameters<typeof mimeBuilder.sendMail>[0];
type SendOptions = {
    timeoutMs?: number;
    onStep?: (text: string) => void;
};

// Перевіряє, чи немає в адресах символів переведення рядка (захист від SMTP-ін'єкції).
function assertSafeAddress(address: string, label: string): void {
    if (!address || /[\r\n<>]/.test(address)) {
        throw new Error(`Некоректна адреса ${label}`);
    }
}

// Зчитує повну (у тому числі багаторядкову) SMTP-відповідь сервера до рядка формату "NNN текст".
function createSmtpReader(readable: ReadableStream<Uint8Array>) {
    const reader = readable.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffered = '';

    async function readResponse(): Promise<{ code: number; lastLine: string }> {
        const lines: string[] = [];
        while (true) {
            const newlineIdx = buffered.indexOf('\n');
            if (newlineIdx === -1) {
                const { value, done } = await reader.read();
                if (done) {
                    throw new Error('Сервер Gmail закрив з\'єднання до завершення відповіді');
                }
                buffered += decoder.decode(value, { stream: true });
                continue;
            }

            const rawLine = buffered.slice(0, newlineIdx);
            buffered = buffered.slice(newlineIdx + 1);
            const line = rawLine.replace(/\r$/, '');
            if (!line) continue;

            lines.push(line);
            if (/^\d{3} /.test(line)) {
                return { code: Number(line.slice(0, 3)), lastLine: line };
            }
        }
    }

    async function release(): Promise<void> {
        try {
            await reader.cancel();
        } catch {
            // Ігноруємо помилку закриття вже завершеного потоку.
        }
        try {
            reader.releaseLock();
        } catch {
            // Ігноруємо, якщо lock уже звільнений.
        }
    }

    return { readResponse, release };
}

function expectCode(res: { code: number; lastLine: string }, allowed: number[], stage: string): void {
    if (!allowed.includes(res.code)) {
        throw new Error(`Gmail відхилив ${stage}: ${res.lastLine}`);
    }
}

// Надсилає лист напряму через SMTP Gmail поверх нативного cloudflare:sockets (implicit TLS на порту 465).
// Замінено попередню спільну глобальну змінну steps на локальний callback onStep, щоб паралельні запити не змішували логи.
export async function sendViaSmtp(
    mail: SmtpMailOptions,
    options: SendOptions = {},
): Promise<{ messageId: string }> {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass) {
        throw new Error('Не задано GMAIL_USER або GMAIL_APP_PASSWORD');
    }

    const timeoutMs = options.timeoutMs ?? 20000;
    const log = (text: string) => options.onStep?.(text);

    // 1. Формуємо MIME-повідомлення та конверт (from/to) через nodemailer без мережі.
    const built = await mimeBuilder.sendMail(mail);
    const envelopeFrom = built.envelope?.from || user;
    const envelopeTo = Array.isArray(built.envelope?.to) ? built.envelope.to : [];
    assertSafeAddress(envelopeFrom, 'відправника');
    if (envelopeTo.length === 0) {
        throw new Error('Не вказано отримувача листа');
    }
    for (const recipient of envelopeTo) {
        assertSafeAddress(recipient, 'отримувача');
    }

    // RFC 5321 dot-stuffing: рядки, що починаються з крапки, подвоюються.
    const rawText = (built.message as Buffer).toString('utf8').replace(/\r\n\./g, '\r\n..');
    const dotStuffed = rawText.startsWith('.') ? `.${rawText}` : rawText;
    const dataPayload = dotStuffed.endsWith('\r\n')
        ? `${dotStuffed}.\r\n`
        : `${dotStuffed}\r\n.\r\n`;

    // 2. Відкриваємо TLS-сокет напряму через cloudflare:sockets.
    log('відкриваю з\'єднання (cloudflare:sockets)');
    const socket = connect(
        { hostname: SMTP_HOST, port: SMTP_PORT },
        { secureTransport: 'on', allowHalfOpen: false },
    );

    const smtpReader = createSmtpReader(socket.readable);
    const writer = socket.writable.getWriter();
    const encoder = new TextEncoder();

    const writeText = (text: string) => writer.write(encoder.encode(text));
    const sendCommand = async (cmd: string, allowedCodes: number[], stage: string, logLabel = stage) => {
        await writeText(`${cmd}\r\n`);
        const res = await smtpReader.readResponse();
        log(`gmail (${logLabel}): ${res.lastLine.slice(0, 100)}`);
        expectCode(res, allowedCodes, stage);
        return res;
    };

    const runSmtp = async (): Promise<{ messageId: string }> => {
        await socket.opened;
        log('захищене з\'єднання відкрито');

        const greeting = await smtpReader.readResponse();
        log(`gmail (greeting): ${greeting.lastLine.slice(0, 100)}`);
        expectCode(greeting, [220], 'greeting');

        await sendCommand('EHLO krolivnytstvo.ua', [250], 'EHLO');
        await sendCommand('AUTH LOGIN', [334], 'AUTH LOGIN');
        // Логін і пароль у base64 ніколи не передаємо в логи кроків.
        await sendCommand(Buffer.from(user, 'utf8').toString('base64'), [334], 'AUTH user', 'user');
        await sendCommand(Buffer.from(pass, 'utf8').toString('base64'), [235], 'AUTH pass', 'auth');

        await sendCommand(`MAIL FROM:<${envelopeFrom}>`, [250], 'MAIL FROM');
        for (const recipient of envelopeTo) {
            await sendCommand(`RCPT TO:<${recipient}>`, [250, 251], 'RCPT TO');
        }

        await sendCommand('DATA', [354], 'DATA');
        await writeText(dataPayload);
        const dataRes = await smtpReader.readResponse();
        log(`gmail (DATA end): ${dataRes.lastLine.slice(0, 100)}`);
        expectCode(dataRes, [250], 'DATA');

        // Коректне завершення сесії; помилка на QUIT не скасовує вже прийнятий лист.
        try {
            await writeText('QUIT\r\n');
            await smtpReader.readResponse();
        } catch {
            // Ігноруємо помилку після успішної відправки.
        }

        return { messageId: String(built.messageId ?? '') };
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([
            runSmtp(),
            new Promise<never>((_resolve, reject) => {
                timer = setTimeout(() => {
                    // Закриваємо завислий сокет одразу при таймауті.
                    socket.close().catch(() => {});
                    reject(new Error(`Немає відповіді ${Math.round(timeoutMs / 1000)} секунд`));
                }, timeoutMs);
            }),
        ]);
    } finally {
        clearTimeout(timer);
        await smtpReader.release();
        try {
            writer.releaseLock();
        } catch {
            // Ігноруємо, якщо lock уже звільнений.
        }
        try {
            await socket.close();
        } catch {
            // Ігноруємо помилку закриття вже закритого сокета.
        }
    }
}

// Зберігаємо сумісний експорт transporter для functions/api/send-email.ts.
// 2026-12-28: замінено transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', getSocket }) на виклик sendViaSmtp через cloudflare:sockets.
export const transporter = {
    sendMail(mail: SmtpMailOptions) {
        return sendViaSmtp(mail, { timeoutMs: 20000 });
    },
};

// Надсилає лист із діагностикою кроків і таймаутом 15 секунд (використовує functions/api/welcome-email.ts).
// 2026-12-28: замінено спільні модульні змінні steps/startedAt на локальні всередині виклику.
export async function sendWithTrace(mail: SmtpMailOptions) {
    const steps: string[] = [];
    const startedAt = Date.now();
    const onStep = (text: string) => {
        const line = `${Date.now() - startedAt}мс ${text}`;
        steps.push(line);
        console.log('[smtp]', line);
    };

    try {
        await sendViaSmtp(mail, { timeoutMs: 15000, onStep });
        return { success: true, steps };
    } catch (err) {
        console.error('[smtp]', err);
        return { success: false, reason: String(err), steps };
    }
}

// Перевірка секрету із заголовка. Якщо секрет не заданий, відмова.
export function isAuthorized(provided: string | null, expected: string | undefined): boolean {
    if (!expected || !provided) return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}
