// Cloudflare Pages Function: GET /api/deploy-stats
// Додано: для адмінки. Рахує деплої Cloudflare Pages за поточний місяць (UTC) по всіх проєктах акаунта.
// Доступ лише адміністратору. Потрібні секрети CF_API_TOKEN (Pages: Read) і CF_ACCOUNT_ID.
import '../_lib/push-setup.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fromVercel } from '../_lib/vercel.js';
import { isAdminRequest } from '../../api/_lib/admin-auth.js';

const MONTHLY_LIMIT = 500; // безкоштовний тариф Cloudflare Pages
const RECENT_COUNT = 5;
// Додано: спільний добовий ліміт запитів Pages Functions і Workers на тарифі Free
const DAILY_REQUEST_LIMIT = 100_000;

// Додано: Pages Functions і Workers мають окремі набори даних, тому запитуємо обидва.
const REQUESTS_QUERY = `query ($accountTag: string!, $start: Time!, $end: Time!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      pages: pagesFunctionsInvocationsAdaptiveGroups(limit: 1000, filter: { datetime_geq: $start, datetime_leq: $end }) {
        sum { requests errors }
      }
      workers: workersInvocationsAdaptive(limit: 1000, filter: { datetime_geq: $start, datetime_leq: $end }) {
        sum { requests errors }
      }
    }
  }
}`;

type Groups = { sum: { requests: number; errors: number } }[];

// Додано: запити за сьогодні (доба UTC, як і обнулення ліміту в Cloudflare).
async function todayRequests(token: string, accountId: string) {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const response = await fetch('https://api.cloudflare.com/client/v4/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            query: REQUESTS_QUERY,
            variables: { accountTag: accountId, start: start.toISOString(), end: now.toISOString() },
        }),
    });
    const data = (await response.json()) as {
        data?: { viewer?: { accounts?: { pages: Groups; workers: Groups }[] } };
        errors?: { message: string }[] | null;
    };
    const account = data.data?.viewer?.accounts?.[0];
    if (!response.ok || data.errors?.length || !account) {
        throw new Error(`GraphQL ${response.status}: ${data.errors?.[0]?.message ?? 'немає даних акаунта'}`);
    }
    const groups = [...account.pages, ...account.workers];
    return {
        used: groups.reduce((total, g) => total + g.sum.requests, 0),
        errors: groups.reduce((total, g) => total + g.sum.errors, 0),
        limit: DAILY_REQUEST_LIMIT,
    };
}
// На тарифі Free одна функція може зробити не більше 50 зовнішніх запитів, залишаємо запас.
const MAX_API_REQUESTS = 40;

interface Deployment {
    created_on: string;
    environment: string;
    is_skipped?: boolean;
    latest_stage?: { status?: string };
    deployment_trigger?: {
        type?: string;
        metadata?: { branch?: string; commit_message?: string };
    };
}

interface CfResponse<T> {
    success: boolean;
    result: T[];
    result_info?: { total_pages?: number };
    errors?: { message: string }[];
}

async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'GET') return res.status(405).end();
    if (!(await isAdminRequest(req))) return res.status(401).end();

    const token = process.env.CF_API_TOKEN;
    const accountId = process.env.CF_ACCOUNT_ID;
    if (!token || !accountId) {
        return res.status(500).json({ error: 'CF_API_TOKEN або CF_ACCOUNT_ID не налаштовані' });
    }

    const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects`;
    let requests = 0;

    async function get<T>(url: string): Promise<CfResponse<T>> {
        requests += 1;
        const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        const data = (await response.json()) as CfResponse<T>;
        if (!response.ok || !data.success) {
            throw new Error(`Cloudflare API ${response.status}: ${data.errors?.[0]?.message ?? 'невідома помилка'}`);
        }
        return data;
    }

    const now = new Date();
    const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);

    try {
        const projects = (await get<{ name: string }>(base)).result;
        let used = 0;
        let partial = false;
        const all: (Deployment & { project: string })[] = [];

        for (const { name } of projects) {
            // Cloudflare віддає деплої від нових до старих, тому зупиняємось на минулому місяці.
            for (let page = 1; ; page += 1) {
                if (requests >= MAX_API_REQUESTS) {
                    partial = true;
                    break;
                }
                const data = await get<Deployment>(`${base}/${encodeURIComponent(name)}/deployments?page=${page}`);
                for (const deployment of data.result) {
                    all.push({ ...deployment, project: name });
                    // Пропущені та завантажені вручну (ad_hoc) деплої не є збірками.
                    const isBuild = !deployment.is_skipped && deployment.deployment_trigger?.type !== 'ad_hoc';
                    if (isBuild && Date.parse(deployment.created_on) >= monthStart) used += 1;
                }
                const oldest = data.result.at(-1);
                if (!oldest || Date.parse(oldest.created_on) < monthStart) break;
                if (page >= (data.result_info?.total_pages ?? page + 1)) break;
            }
        }

        const recent = all
            .sort((a, b) => Date.parse(b.created_on) - Date.parse(a.created_on))
            .slice(0, RECENT_COUNT)
            .map((d) => ({
                project: d.project,
                createdOn: d.created_on,
                environment: d.environment,
                status: d.latest_stage?.status ?? 'unknown',
                branch: d.deployment_trigger?.metadata?.branch ?? '',
                message: d.deployment_trigger?.metadata?.commit_message ?? '',
            }));

        // Додано: збій статистики запитів не ховає лічильник деплоїв.
        let dailyRequests: Awaited<ReturnType<typeof todayRequests>> | null = null;
        let requestsError = '';
        try {
            dailyRequests = await todayRequests(token, accountId);
        } catch (err) {
            console.error('[deploy-stats] requests', err);
            requestsError = err instanceof Error ? err.message : 'невідома помилка';
        }

        return res.status(200).json({
            dailyRequests,
            requestsError,
            used,
            limit: MONTHLY_LIMIT,
            remaining: Math.max(0, MONTHLY_LIMIT - used),
            partial,
            recent,
        });
    } catch (err) {
        console.error('[deploy-stats]', err);
        // Змінено: замість загального тексту віддаємо причину (бачить лише адміністратор, токена в ній немає).
        return res.status(502).json({ error: err instanceof Error ? err.message : 'невідома помилка' });
    }
}

export const onRequest = fromVercel(handler);
