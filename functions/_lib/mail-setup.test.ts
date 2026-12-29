// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { readdirSync } from 'node:fs';

const { registerTemplate, sendViaSmtp, transporter } = vi.hoisted(() => ({
    registerTemplate: vi.fn(),
    sendViaSmtp: vi.fn().mockResolvedValue({ messageId: '1' }),
    transporter: {} as { sendMail: (mail: object) => Promise<unknown> },
}));
vi.mock('./mailer.js', () => ({ sendViaSmtp }));
vi.mock('../../api/_lib/email.js', () => ({ transporter }));
vi.mock('../../api/_lib/email-templates.js', () => ({ registerTemplate }));
// Cloudflare імпортує .html як текст, Vitest так не вміє, тому підставляємо текст.
vi.mock('../../api/_lib/email-templates/lyst-anons_novogo_funktsionalu.html', () => ({ default: 'lyst-anons_novogo_funktsionalu.html' }));
vi.mock('../../api/_lib/email-templates/lyst-deactivated_invite_code.html', () => ({ default: 'lyst-deactivated_invite_code.html' }));
vi.mock('../../api/_lib/email-templates/lyst-kvytantsiya_pro_oplatu.html', () => ({ default: 'lyst-kvytantsiya_pro_oplatu.html' }));
vi.mock('../../api/_lib/email-templates/lyst-limit-nablyzhennya.html', () => ({ default: 'lyst-limit-nablyzhennya.html' }));
vi.mock('../../api/_lib/email-templates/lyst-limit-perevyshcheno.html', () => ({ default: 'lyst-limit-perevyshcheno.html' }));
vi.mock('../../api/_lib/email-templates/lyst-nagaduvannya_pro_avtoprodovzhennya.html', () => ({ default: 'lyst-nagaduvannya_pro_avtoprodovzhennya.html' }));
vi.mock('../../api/_lib/email-templates/lyst-nagaduvannya_z_kabinetu.html', () => ({ default: 'lyst-nagaduvannya_z_kabinetu.html' }));
vi.mock('../../api/_lib/email-templates/lyst-nevdala_oplata.html', () => ({ default: 'lyst-nevdala_oplata.html' }));
vi.mock('../../api/_lib/email-templates/lyst-pidpyska_aktyvovana.html', () => ({ default: 'lyst-pidpyska_aktyvovana.html' }));
vi.mock('../../api/_lib/email-templates/lyst-pidpyska_skasovana.html', () => ({ default: 'lyst-pidpyska_skasovana.html' }));
vi.mock('../../api/_lib/email-templates/lyst-pidtverdzhennya_zminy_danykh.html', () => ({ default: 'lyst-pidtverdzhennya_zminy_danykh.html' }));
vi.mock('../../api/_lib/email-templates/lyst-povernennya_pislya_skasuvannya.html', () => ({ default: 'lyst-povernennya_pislya_skasuvannya.html' }));
vi.mock('../../api/_lib/email-templates/lyst-probnyi_period_rozpochato.html', () => ({ default: 'lyst-probnyi_period_rozpochato.html' }));
vi.mock('../../api/_lib/email-templates/lyst-probnyi_period_zaversheno_pidpyska.html', () => ({ default: 'lyst-probnyi_period_zaversheno_pidpyska.html' }));
vi.mock('../../api/_lib/email-templates/lyst-probnyi_period_zavershuyetsya_skoro.html', () => ({ default: 'lyst-probnyi_period_zavershuyetsya_skoro.html' }));
vi.mock('../../api/_lib/email-templates/lyst-reaktyvatsiya_neaktyvnykh.html', () => ({ default: 'lyst-reaktyvatsiya_neaktyvnykh.html' }));
vi.mock('../../api/_lib/email-templates/lyst-skydannya_parolya.html', () => ({ default: 'lyst-skydannya_parolya.html' }));
vi.mock('../../api/_lib/email-templates/lyst-vidguk_pislya_probnogo.html', () => ({ default: 'lyst-vidguk_pislya_probnogo.html' }));
vi.mock('../../api/_lib/email-templates/lyst-vitannya_pislya_reyestratsii.html', () => ({ default: 'lyst-vitannya_pislya_reyestratsii.html' }));

await import('./mail-setup.js');

describe('mail-setup', () => {
    it('підключає всі шаблони листів із папки', () => {
        const files = readdirSync('api/_lib/email-templates').filter((name) => name.endsWith('.html'));
        const registered = registerTemplate.mock.calls.map(([name]) => name);
        expect(registered.sort()).toEqual(files.sort());
    });

    it('реєструє кожен шаблон із його власним вмістом', () => {
        for (const [name, content] of registerTemplate.mock.calls) expect(content).toBe(name);
    });

    it('спрямовує листи з api/ через з\'єднання Cloudflare', async () => {
        await transporter.sendMail({ to: 'user@example.com' });
        expect(sendViaSmtp).toHaveBeenCalledWith({ to: 'user@example.com' }, { timeoutMs: 20000 });
    });
});
