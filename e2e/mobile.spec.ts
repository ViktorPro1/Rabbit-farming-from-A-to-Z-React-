import { test, expect } from '@playwright/test';

// Мобільні сценарії. Запускаються лише в проєкті «Mobile Chrome»
// (див. playwright.config.ts), екран Pixel 5: 393x727.

test.describe('Мобільна версія', () => {
    // Змінено: бургер у шапці на телефоні сховано, меню відкривається кнопкою «Меню»
    // в нижній панелі (раніше тут перевірявся бургер і кнопка «Закрити меню»).
    test('нижня панель показує кнопку «Меню»', async ({ page }) => {
        await page.goto('/');
        const bottomNav = page.getByRole('navigation', { name: 'Нижнє меню' });
        await expect(bottomNav.getByRole('button', { name: 'Меню' })).toBeVisible();
    });

    test('кнопка «Меню» відкриває і закриває мобільне меню', async ({ page }) => {
        await page.goto('/');
        const menuButton = page
            .getByRole('navigation', { name: 'Нижнє меню' })
            .getByRole('button', { name: 'Меню' });
        // includeHidden: закрите меню сховане через visibility, але в DOM лишається
        const drawer = page.getByRole('navigation', { name: 'Мобільне меню', includeHidden: true });

        await expect(drawer).not.toHaveClass(/drawer--open/);

        await menuButton.click();
        await expect(drawer).toHaveClass(/drawer--open/);

        // Повторне натискання закриває меню
        await menuButton.click();
        await expect(drawer).not.toHaveClass(/drawer--open/);
    });

    for (const path of ['/', '/breeds', '/beginner-guide']) {
        test(`сторінка ${path} без горизонтальної прокрутки`, async ({ page }) => {
            await page.goto(path);
            await expect(page.locator('h1').first()).toBeVisible();
            const overflow = await page.evaluate(
                () => document.documentElement.scrollWidth - window.innerWidth,
            );
            expect(overflow).toBeLessThanOrEqual(0);
        });
    }
});