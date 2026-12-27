// Дає запустити обробник з папки api/ (написаний для Vercel) на Cloudflare Pages.
import type { VercelRequest, VercelResponse } from '@vercel/node';

type Handler = (req: VercelRequest, res: VercelResponse) => unknown;

export function fromVercel(handler: Handler) {
    return async ({ request }: { request: Request }): Promise<Response> => {
        const req = {
            method: request.method,
            headers: Object.fromEntries(request.headers),
            query: Object.fromEntries(new URL(request.url).searchParams),
            body: await request.json().catch(() => undefined),
        };

        let status = 200;
        let response: Response | undefined;
        const res = {
            status(code: number) {
                status = code;
                return res;
            },
            json(data: unknown) {
                response = Response.json(data, { status });
                return res;
            },
            end() {
                response = new Response(null, { status });
                return res;
            },
        };

        await handler(req as unknown as VercelRequest, res as unknown as VercelResponse);
        return response ?? new Response(null, { status });
    };
}
