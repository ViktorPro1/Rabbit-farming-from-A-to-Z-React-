// @vitest-environment node
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { createDecipheriv, createECDH, createPublicKey, hkdfSync, randomBytes, verify } from 'node:crypto';
import { Buffer } from 'node:buffer';

const { webpush } = vi.hoisted(() => ({ webpush: {} as Record<string, unknown> }));
vi.mock('../../api/_lib/push.js', () => ({ webpush }));

import { encrypt, vapidHeader } from './push-setup.js';

// Пристрій отримувача: власна пара ключів і секрет, як у справжньої підписки.
const device = createECDH('prime256v1');
device.generateKeys();
const auth = randomBytes(16);
const subscription = {
    endpoint: 'https://push.example.com/send/abc',
    keys: { p256dh: device.getPublicKey().toString('base64url'), auth: auth.toString('base64url') },
};

const server = createECDH('prime256v1');
server.generateKeys();
const publicKey = server.getPublicKey().toString('base64url');

// Розшифровує повідомлення так, як це робить браузер (RFC 8291).
function decrypt(message: Uint8Array) {
    const data = Buffer.from(message);
    const salt = data.subarray(0, 16);
    const keyLength = data[20];
    const senderPublic = data.subarray(21, 21 + keyLength);
    const body = data.subarray(21 + keyLength);
    const derive = (ikm: Buffer, s: Buffer, info: Buffer, length: number) =>
        Buffer.from(hkdfSync('sha256', ikm, s, info, length));
    const ikm = derive(
        device.computeSecret(senderPublic),
        auth,
        Buffer.concat([Buffer.from('WebPush: info\0'), device.getPublicKey(), senderPublic]),
        32,
    );
    const key = derive(ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
    const nonce = derive(ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12);
    const decipher = createDecipheriv('aes-128-gcm', key, nonce);
    decipher.setAuthTag(body.subarray(body.length - 16));
    const plain = Buffer.concat([decipher.update(body.subarray(0, body.length - 16)), decipher.final()]);
    return plain.subarray(0, plain.length - 1).toString('utf8');
}

const send = () =>
    (webpush.sendNotification as (s: typeof subscription, p: string) => Promise<{ statusCode: number }>)(
        subscription,
        'Привіт',
    );

beforeAll(() => {
    process.env.VITE_VAPID_PUBLIC_KEY = publicKey;
    process.env.VAPID_PRIVATE_KEY = server.getPrivateKey().toString('base64url');
    process.env.VAPID_SUBJECT = 'mailto:test@example.com';
});

afterEach(() => vi.unstubAllGlobals());

describe('push-setup', () => {
    it('шифрує текст так, що пристрій може його прочитати', async () => {
        expect(decrypt(await encrypt(subscription, 'Завтра окріл'))).toBe('Завтра окріл');
    });

    it('створює чинний підпис VAPID', async () => {
        const header = await vapidHeader(subscription.endpoint);
        const match = header.match(/^vapid t=([^,]+), k=(.+)$/)!;
        const [head, payload, signature] = match[1].split('.');
        const point = Buffer.from(match[2], 'base64url');
        const key = createPublicKey({
            format: 'jwk',
            key: {
                kty: 'EC',
                crv: 'P-256',
                x: point.subarray(1, 33).toString('base64url'),
                y: point.subarray(33).toString('base64url'),
            },
        });
        const valid = verify(
            'sha256',
            Buffer.from(`${head}.${payload}`),
            { key, dsaEncoding: 'ieee-p1363' },
            Buffer.from(signature, 'base64url'),
        );
        expect(valid).toBe(true);
        expect(JSON.parse(Buffer.from(payload, 'base64url').toString())).toMatchObject({
            aud: 'https://push.example.com',
            sub: 'mailto:test@example.com',
        });
    });

    it('надсилає запит сервісу доставки', async () => {
        const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
        vi.stubGlobal('fetch', fetchMock);
        await expect(send()).resolves.toMatchObject({ statusCode: 201 });
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe(subscription.endpoint);
        expect(options.headers['Content-Encoding']).toBe('aes128gcm');
    });

    it('повертає statusCode, щоб недійсна підписка видалялась', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('gone', { status: 410 })));
        await expect(send()).rejects.toMatchObject({ statusCode: 410, body: 'gone' });
    });
});
