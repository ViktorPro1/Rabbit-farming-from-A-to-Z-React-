// Спільне з'єднання з Gmail для всіх функцій Cloudflare.
import { connect } from 'node:tls';
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import nodemailer from 'nodemailer';

export const FROM_ADDRESS = `"Кролівництво від А до Я" <${process.env.GMAIL_USER}>`;

// Тимчасова діагностика: кроки з'єднання, щоб бачити, де саме зависає. Паролі сюди не потрапляють.
let steps: string[] = [];
let startedAt = Date.now();

function step(text: string) {
    const line = `${Date.now() - startedAt}мс ${text}`;
    steps.push(line);
    console.log('[smtp]', line);
}

// Беремо з логів nodemailer тільки відповіді сервера Gmail та помилки.
function fromNodemailer(entry: { tnx?: string; err?: Error }, message?: unknown) {
    if (entry?.tnx === 'server') step(`gmail: ${String(message).slice(0, 80)}`);
    else if (entry?.err) step(`помилка: ${entry.err.message}`);
}
const smtpLogger = {
    level() {},
    trace: fromNodemailer,
    debug: fromNodemailer,
    info: fromNodemailer,
    warn: fromNodemailer,
    error: fromNodemailer,
    fatal: fromNodemailer,
};

// Cloudflare не дозволяє з'єднуватися з Gmail за IP-адресою, тому відкриваємо з'єднання за іменем сервера.
export const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
    },
    logger: smtpLogger,
    debug: true,
    getSocket(_options, callback) {
        step('відкриваю з\'єднання');
        const socket = connect({ host: 'smtp.gmail.com', port: 465, servername: 'smtp.gmail.com' });
        const onError = (err: Error) => callback(err, false);
        socket.once('error', onError);
        socket.once('connect', () => step('з\'єднано'));
        socket.once('end', () => step('сервер завершив з\'єднання'));
        socket.once('close', () => step('з\'єднання закрите'));
        socket.once('secureConnect', () => {
            step('захищене з\'єднання готове');
            socket.removeListener('error', onError);
            callback(null, { connection: socket, secured: true });
        });
    },
});

// Надсилає лист, але не чекає довше 15 секунд і повертає пройдені кроки.
export async function sendWithTrace(mail: Parameters<typeof transporter.sendMail>[0]) {
    steps = [];
    startedAt = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        await Promise.race([
            transporter.sendMail(mail),
            new Promise<never>((_resolve, reject) => {
                timer = setTimeout(() => reject(new Error('Немає відповіді 15 секунд')), 15000);
            }),
        ]);
        return { success: true, steps };
    } catch (err) {
        console.error('[smtp]', err);
        return { success: false, reason: String(err), steps };
    } finally {
        clearTimeout(timer);
    }
}

// Перевірка секрету із заголовка. Якщо секрет не заданий, відмова.
export function isAuthorized(provided: string | null, expected: string | undefined): boolean {
    if (!expected || !provided) return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}
