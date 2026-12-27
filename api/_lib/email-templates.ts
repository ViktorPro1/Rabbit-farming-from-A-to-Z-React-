import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Змінено: шлях визначається лише під час читання з диска, а не при завантаженні модуля.
// На Cloudflare диска з шаблонами немає, і обчислення на старті там не потрібне.
const templatesDir = () => join(dirname(fileURLToPath(import.meta.url)), 'email-templates');

const cache = new Map<string, string>();

// Додано: дає заздалегідь покласти шаблон у кеш (використовується на Cloudflare).
export function registerTemplate(filename: string, html: string): void {
    cache.set(filename, html);
}

// Читає html-файл з api/_lib/email-templates/ один раз і кешує в пам'яті
// на весь час життя serverless-інстансу (не на диск — просто в модульну змінну),
// щоб не робити зайвий readFileSync на кожен рядок при розсилці багатьом користувачам.
export function loadTemplate(filename: string): string {
    const cached = cache.get(filename);
    if (cached) return cached;

    const html = readFileSync(join(templatesDir(), filename), 'utf-8');
    cache.set(filename, html);
    return html;
}

// Проста підстановка {{PLACEHOLDER}} → значення, без зайвих залежностей
export function renderTemplate(filename: string, vars: Record<string, string> = {}): string {
    let html = loadTemplate(filename);
    for (const [key, value] of Object.entries(vars)) {
        // Функція-замінник, щоб символи $ у значенні ($$, $&, $1...) вставлялися буквально
        html = html.replaceAll(`{{${key}}}`, () => value);
    }
    return html;
}