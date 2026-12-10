// Перевіряє, що в CSS-файлах немає правила @import (правило 3 в AGENTS.md:
// @import ламає збірку). Коментарі /* ... */ ігноруються, бо в проєкті
// є коментарі на кшталт "Без @import" — це не порушення.
//
// Запуск: node scripts/check-css-imports.mjs
// При знахідці виводить файл і рядок та завершується з кодом 1.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIRS = ['src', 'public'];

function collectCss(dir, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules') continue;
            collectCss(full, out);
        } else if (entry.name.endsWith('.css')) {
            out.push(full);
        }
    }
    return out;
}

// Замінює коментарі пробілами, зберігаючи переноси рядків,
// щоб номери рядків у повідомленні лишалися правильними.
function stripComments(css) {
    return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

const files = DIRS.flatMap((d) => collectCss(path.join(ROOT, d)));
const problems = [];

for (const file of files) {
    const lines = stripComments(fs.readFileSync(file, 'utf8')).split('\n');
    lines.forEach((line, i) => {
        if (/@import\b/i.test(line)) {
            problems.push(`${path.relative(ROOT, file)}:${i + 1}: ${line.trim()}`);
        }
    });
}

if (problems.length > 0) {
    console.error('Знайдено @import у CSS (заборонено правилом 3 в AGENTS.md):');
    for (const p of problems) console.error('  ' + p);
    process.exit(1);
}

console.log(`OK: перевірено ${files.length} CSS-файлів, @import не знайдено.`);
