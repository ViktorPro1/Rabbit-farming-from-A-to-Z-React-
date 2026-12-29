// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { fromVercel } from './vercel.js';

const post = (body?: string) =>
    new Request('https://example.com/api/x?id=7', { method: 'POST', headers: { 'x-push-secret': 'abc' }, body });

describe('fromVercel', () => {
    it('передає обробнику метод, заголовки, параметри і тіло', async () => {
        let received: unknown;
        const run = fromVercel((req, res) => {
            received = { method: req.method, secret: req.headers['x-push-secret'], query: req.query, body: req.body };
            res.status(200).json({ ok: true });
        });
        await run({ request: post('{"title":"тест"}') });
        expect(received).toEqual({ method: 'POST', secret: 'abc', query: { id: '7' }, body: { title: 'тест' } });
    });

    it('повертає статус і JSON обробника', async () => {
        const response = await fromVercel((_req, res) => res.status(401).json({ error: 'ні' }))({ request: post() });
        expect(response.status).toBe(401);
        await expect(response.json()).resolves.toEqual({ error: 'ні' });
    });

    it('не падає, коли тіло не є JSON', async () => {
        let body: unknown = 'не викликано';
        const run = fromVercel((req, res) => {
            body = req.body;
            res.status(204).end();
        });
        const response = await run({ request: post('не json') });
        expect(response.status).toBe(204);
        expect(body).toBeUndefined();
    });
});
