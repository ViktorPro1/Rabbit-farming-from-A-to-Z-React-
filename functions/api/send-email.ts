// Cloudflare Pages Function: POST /api/send-email
// Та сама логіка, що й у api/send-email.ts для Vercel. Файл у api/ не змінюється.
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { connect } from 'node:tls';
import nodemailer from 'nodemailer';
import { FROM_ADDRESS } from '../../api/_lib/email.js';

// Cloudflare не дозволяє з'єднуватися з Gmail за IP-адресою, а nodemailer робить саме так.
// Тому відкриваємо захищене з'єднання самі, за іменем сервера.
const transporter = nodemailer.createTransport({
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

function isAuthorized(provided: string | null, expected: string | undefined): boolean {
    if (!expected || !provided) return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}

export async function onRequestPost({ request }: { request: Request }): Promise<Response> {
    if (!isAuthorized(request.headers.get('x-send-secret'), process.env.SEND_EMAIL_SECRET)) {
        return new Response(null, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as
        | { to?: string; subject?: string; html?: string }
        | null;
    const { to, subject, html } = body ?? {};
    if (!to || !subject || !html) {
        return Response.json({ error: 'Missing to, subject or html' }, { status: 400 });
    }

    try {
        const info = await transporter.sendMail({ from: FROM_ADDRESS, to, subject, html });
        return Response.json({ success: true, id: info.messageId });
    } catch (err) {
        console.error('[send-email]', err);
        return Response.json({ error: 'Failed to send email', reason: String(err) }, { status: 502 });
    }
}