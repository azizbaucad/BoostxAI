import { test, expect } from '@playwright/test';

test.describe('E2E: Onboarding & Configuration', () => {
  test('L\'utilisateur peut s\'inscrire et configurer sa voix de marque', async ({ page }) => {
    await page.goto('/signup');

    // 1. Inscription
    await page.fill('input[type="email"]', 'test-onboarding@boostxai.com');
    await page.fill('input[type="password"]', 'Password123!');
    await page.getByRole('button', { name: /démarrer gratuitement/i }).click();

    // Redirection vers le dashboard après inscription
    await page.waitForURL('**/dashboard');
    await expect(page.getByRole('heading', { name: /bonjour/i })).toBeVisible();

    // 2. Navigation vers la Configuration de la Voix de Marque
    await page.goto('/settings/brand-voice');
    await expect(page.getByRole('heading', { name: /voix de marque/i })).toBeVisible();

    // 3. Configuration des Sujets à Éviter
    const excludeInput = page.getByPlaceholder(/ajouter un sujet/i).first();
    if (await excludeInput.isVisible()) {
      await excludeInput.fill('Politique');
      await excludeInput.press('Enter');
      await expect(page.getByText('Politique')).toBeVisible();
    }
  });
});
