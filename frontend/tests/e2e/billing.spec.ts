import { test, expect } from '@playwright/test';

test.describe('E2E: Billing & Upgrade', () => {
  test('L\'utilisateur peut naviguer vers l\'upgrade et voir les plans', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Navigation depuis le sidebar
    await page.goto('/billing');
    
    await expect(page.getByRole('heading', { name: /abonnement/i })).toBeVisible();

    // Vérification de la présence des plans (Free, Pro, Prestige)
    await expect(page.getByText(/Pro/i).first()).toBeVisible();
    await expect(page.getByText(/Prestige/i).first()).toBeVisible();

    // Vérification du bouton d'upgrade
    const upgradeBtns = page.getByRole('button', { name: /passer à pro|choisir ce plan/i });
    await expect(upgradeBtns.first()).toBeVisible();
  });
});
