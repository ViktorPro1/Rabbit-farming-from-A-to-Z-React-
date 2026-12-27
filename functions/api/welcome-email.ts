// Cloudflare Pages Function: POST /api/welcome-email (викликає вебхук Supabase)
import { transporter, FROM_ADDRESS, isAuthorized } from '../_lib/mailer.js';
// Шаблон вбудовується у функцію під час збірки, тому з диска нічого не читаємо.
import html from '../../api/_lib/email-templates/lyst-vitannya_pislya_reyestratsii.html';

export async function onRequestPost({ request }: { request: Request }): Promise<Response> {
    if (!isAuthorized(request.headers.get('x-webhook-secret'), process.env.SUPABASE_WEBHOOK_SECRET)) {
        return new Response(null, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as { record?: { email?: string } } | null;
    const email = body?.record?.email;
    if (!email) return Response.json({ error: 'Missing email in record' }, { status: 400 });

    try {
        await transporter.sendMail({
            from: FROM_ADDRESS,
            to: email,
            subject: 'Вітаємо в «Кролівництво від А до Я»!',
            html,
        });
        return Response.json({ success: true });
    } catch (err) {
        console.error('[welcome-email]', err);
        return Response.json({ error: 'Failed to send welcome email' }, { status: 502 });
    }
}
