// Відправка push-сповіщень для Cloudflare. Бібліотека web-push тут не працює,
// бо Cloudflare не підтримує crypto.createECDH, тому шифруємо вбудованим WebCrypto (RFC 8291 і RFC 8292).
import { webpush } from '../../api/_lib/push.js';

type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };

type Key = Awaited<ReturnType<typeof crypto.subtle.importKey>>;
const text = new TextEncoder();

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function toBase64Url(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function join(...parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
    const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
    let offset = 0;
    for (const part of parts) {
        result.set(part, offset);
        offset += part.length;
    }
    return result;
}

async function hkdf(salt: Uint8Array<ArrayBuffer>, ikm: Uint8Array<ArrayBuffer>, info: Uint8Array<ArrayBuffer>, length: number) {
    const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8);
    return new Uint8Array(bits);
}

// Шифрує текст сповіщення ключами конкретного пристрою (формат aes128gcm).
export async function encrypt(subscription: Subscription, payload: string) {
    const clientPublic = fromBase64Url(subscription.keys.p256dh);
    const clientAuth = fromBase64Url(subscription.keys.auth);
    const curve = { name: 'ECDH', namedCurve: 'P-256' };

    const server = (await crypto.subtle.generateKey(curve, true, ['deriveBits'])) as unknown as { publicKey: Key; privateKey: Key };
    const serverPublic = new Uint8Array((await crypto.subtle.exportKey('raw', server.publicKey)) as ArrayBuffer);
    const clientKey = await crypto.subtle.importKey('raw', clientPublic, curve, false, []);
    const shared = new Uint8Array(
        await crypto.subtle.deriveBits({ name: 'ECDH', public: clientKey }, server.privateKey, 256)
    );

    const ikm = await hkdf(clientAuth, shared, join(text.encode('WebPush: info\0'), clientPublic, serverPublic), 32);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const contentKey = await hkdf(salt, ikm, text.encode('Content-Encoding: aes128gcm\0'), 16);
    const nonce = await hkdf(salt, ikm, text.encode('Content-Encoding: nonce\0'), 12);

    const aes = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt']);
    const encrypted = new Uint8Array(
        await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, join(text.encode(payload), new Uint8Array([2])))
    );

    // Заголовок: сіль, розмір запису 4096, довжина ключа 65, ключ сервера.
    return join(salt, new Uint8Array([0, 0, 16, 0, serverPublic.length]), serverPublic, encrypted);
}

// Підпис VAPID: доводить сервісу доставки, що сповіщення надсилає саме наш сайт.
export async function vapidHeader(endpoint: string) {
    const publicKey = process.env.VITE_VAPID_PUBLIC_KEY!;
    const point = fromBase64Url(publicKey);
    const key = await crypto.subtle.importKey(
        'jwk',
        {
            kty: 'EC',
            crv: 'P-256',
            d: process.env.VAPID_PRIVATE_KEY!,
            x: toBase64Url(point.slice(1, 33)),
            y: toBase64Url(point.slice(33, 65)),
        },
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['sign']
    );
    const encode = (value: object) => toBase64Url(text.encode(JSON.stringify(value)));
    const unsigned = `${encode({ typ: 'JWT', alg: 'ES256' })}.${encode({
        aud: new URL(endpoint).origin,
        exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
        sub: process.env.VAPID_SUBJECT,
    })}`;
    const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, text.encode(unsigned));
    return `vapid t=${unsigned}.${toBase64Url(new Uint8Array(signature))}, k=${publicKey}`;
}

async function sendNotification(subscription: Subscription, payload: string) {
    const response = await fetch(subscription.endpoint, {
        method: 'POST',
        headers: {
            Authorization: await vapidHeader(subscription.endpoint),
            'Content-Encoding': 'aes128gcm',
            'Content-Type': 'application/octet-stream',
            TTL: '2419200',
        },
        body: await encrypt(subscription, payload),
    });
    const body = await response.text();
    if (!response.ok) {
        // statusCode потрібен, щоб api/ видаляв недійсні підписки (404 і 410).
        throw Object.assign(new Error(`Сервіс доставки відповів ${response.status}`), {
            statusCode: response.status,
            body,
        });
    }
    return { statusCode: response.status, body, headers: {} };
}

// Код з api/ (ручна розсилка і щоденні нагадування) надсилає сповіщення через цю функцію.
webpush.sendNotification = sendNotification as unknown as typeof webpush.sendNotification;
