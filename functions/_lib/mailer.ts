// Спільне з'єднання з Gmail для всіх функцій Cloudflare.
import { connect } from 'node:tls';
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import nodemailer from 'nodemailer';

export const FROM_ADDRESS = `"Кролівництво від А до Я" <${process.env.GMAIL_USER}>`;

// Cloudflare не дозволяє з'єднуватися з Gmail за IP-адресою, тому відкриваємо з'єднання за іменем сервера.
export const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
    },
    getSocket(_options, callback) {
        const socket = connect({ host: 'smtp.gmail.com', port: 465, servername: 'smtp.gmail.com' });
        const onError = (err: Error) => callback(err, false);
        socket.once('error', onError);
        socket.once('secureConnect', () => {
            socket.removeListener('error', onError);
            callback(null, { connection: socket, secured: true });
        });
    },
});

// Перевірка секрету із заголовка. Якщо секрет не заданий, відмова.
export function isAuthorized(provided: string | null, expected: string | undefined): boolean {
    if (!expected || !provided) return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}
