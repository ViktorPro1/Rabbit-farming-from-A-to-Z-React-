// Cloudflare Pages Function: POST /api/send-email
// Та сама логіка, що й у api/send-email.ts для Vercel. Файл у api/ не змінюється.
import { timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { transporter, FROM_ADDRESS } from '../../api/_lib/email.js';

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