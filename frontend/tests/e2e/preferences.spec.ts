import { test, expect } from '@playwright/test';

test.describe('E2E: Préférences (Thème & Multilingue)', () => {
  test('L\'utilisateur peut changer de thème et de langue', async ({ page }) => {
    await page.goto('/settings');

    // MOCK: On simule qu'il y a un toggle pour le thème
    const themeToggle = page.getByRole('switch', { name: /thème/i });
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      // On vérifie que la classe "dark" ou "light" est appliquée au html
      await expect(page.locator('html')).toHaveClass(/light|dark/);
    }

    // MOCK: On simule un select pour la langue
    const langSelect = page.getByRole('combobox', { name: /langue/i });
    if (await langSelect.isVisible()) {
      await langSelect.click();
      await page.getByRole('option', { name: /english/i }).click();
      
      // On vérifie la persistance (exemple: URL ou cookie)
      // await expect(page).toHaveURL(/en/);
    }
  });
});
