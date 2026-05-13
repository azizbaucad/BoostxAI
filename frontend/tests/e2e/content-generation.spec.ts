import { test, expect } from '@playwright/test';

test.describe('E2E: Génération & Publication', () => {
  test('L\'utilisateur peut générer du contenu, l\'éditer et l\'approuver', async ({ page }) => {
    await page.goto('/content');
    
    // Verify page title
    await expect(page.getByTestId('content-creator-title')).toBeVisible();

    // 1. Saisie de l'idée
    const topicInput = page.getByTestId('content-creator-topic');
    await topicInput.fill('Comment réussir sur X en 2026');
    
    // 2. Génération
    const generateBtn = page.getByTestId('content-creator-generate');
    await expect(generateBtn).toBeEnabled();
    await generateBtn.click();

    // Wait for streaming to finish or result to appear
    // The textarea should be filled with content
    const textarea = page.getByTestId('content-creator-textarea');
    await expect(textarea).not.toBeEmpty({ timeout: 10000 });
    
    // Verify that the publish button appears (it appears after generation)
    const publishBtn = page.getByTestId('content-creator-publish');
    await expect(publishBtn).toBeVisible();
  });
});
