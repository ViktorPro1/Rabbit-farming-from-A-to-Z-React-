// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Buffer } from 'node:buffer';

const { connect } = vi.hoisted(() => ({ connect: vi.fn() }));
vi.mock('cloudflare:sockets', () => ({ connect }));

import { sendViaSmtp, sendWithTrace, isAuthorized } from './mailer.js';

// Підробний сервер Gmail: відповідає на кожну команду по черзі.
function fakeSocket(replies: string[]) {
    const sent: string[] = [];
    let controller: ReadableStreamDefaultController<Uint8Array>;
    const push = () => {
        const reply = replies.shift();
        if (reply) controller.enqueue(new TextEncoder().encode(`${reply}\r\n`));
    };
    const readable = new ReadableStream<Uint8Array>({
        start(c) {
            controller = c;
            push();
        },
    });
    const writable = new WritableStream<Uint8Array>({
        write(chunk) {
            sent.push(new TextDecoder().decode(chunk));
            push();
        },
    });
    return { sent, socket: { readable, writable, opened: Promise.resolve(), close: () => Promise.resolve() } };
}

const ok = () => [
    '220 ready', '250 hello', '334 user', '334 pass', '235 ok',
    '250 from', '250 rcpt', '354 go', '250 queued', '221 bye',
];
const mail = { from: 'site@example.com', to: 'user@example.com', subject: 'Тема', text: '.крапка на початку' };

beforeEach(() => {
    process.env.GMAIL_USER = 'site@example.com';
    process.env.GMAIL_APP_PASSWORD = 'test-password';
    connect.mockReset();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe('sendViaSmtp', () => {
    it('проходить усі команди SMTP і надсилає лист', async () => {
        const server = fakeSocket(ok());
        connect.mockReturnValue(server.socket);
        await expect(sendViaSmtp(mail)).resolves.toHaveProperty('messageId');
        expect(connect).toHaveBeenCalledWith(
            { hostname: 'smtp.gmail.com', port: 465 },
            expect.objectContaining({ secureTransport: 'on' }),
        );
        const commands = server.sent.join('');
        expect(commands).toContain('MAIL FROM:<site@example.com>');
        expect(commands).toContain('RCPT TO:<user@example.com>');
        expect(commands.endsWith('QUIT\r\n')).toBe(true);
    });

    it('дає помилку, коли Gmail не прийняв пароль', async () => {
        connect.mockReturnValue(fakeSocket(['220 ready', '250 hello', '334 user', '334 pass', '535 bad']).socket);
        await expect(sendViaSmtp(mail)).rejects.toThrow('535 bad');
    });

    it('не пише пароль у журнал кроків', async () => {
        connect.mockReturnValue(fakeSocket(ok()).socket);
        const result = await sendWithTrace(mail);
        expect(result.success).toBe(true);
        const steps = result.steps.join('\n');
        expect(steps).not.toContain('test-password');
        expect(steps).not.toContain(Buffer.from('test-password').toString('base64'));
    });

    it('зупиняється за таймаутом, коли сервер мовчить', async () => {
        connect.mockReturnValue(fakeSocket([]).socket);
        await expect(sendViaSmtp(mail, { timeoutMs: 50 })).rejects.toThrow('Немає відповіді');
    });

    it('не підключається без налаштувань пошти', async () => {
        delete process.env.GMAIL_APP_PASSWORD;
        await expect(sendViaSmtp(mail)).rejects.toThrow('GMAIL_APP_PASSWORD');
        expect(connect).not.toHaveBeenCalled();
    });
});

describe('isAuthorized', () => {
    it('пропускає лише правильний секрет', () => {
        expect(isAuthorized('secret', 'secret')).toBe(true);
        expect(isAuthorized('wrong!', 'secret')).toBe(false);
        expect(isAuthorized(null, 'secret')).toBe(false);
        expect(isAuthorized('secret', undefined)).toBe(false);
    });
});
