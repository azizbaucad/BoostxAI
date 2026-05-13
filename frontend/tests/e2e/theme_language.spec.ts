import { test, expect } from '@playwright/test';

/**
 * End‑to‑end test validating that the Light/Dark theme toggle works
 * and that the language switch (FR ↔ EN) is functional.
 */

test.describe('Theme & Bilingual UI sanity', () => {
  const baseUrl = 'http://localhost:3000/';

  test('light/dark toggle persists across reloads', async ({ page }) => {
    await page.goto(baseUrl);
    const toggle = page.getByTestId('theme-toggle');
    await expect(toggle).toBeVisible();
    
    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'light');
    await toggle.click();
    await page.waitForTimeout(500);
    
    const afterTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(afterTheme).not.toBe(initialTheme);
    
    await page.reload();
    const persistedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(persistedTheme).toBe(afterTheme);
  });

  test('Bilingual switch EN → FR → EN', async ({ page }) => {
    await page.goto(baseUrl);
    
    // Default is English
    const html = page.locator('html');
    await expect(html).toHaveAttribute('lang', /en/);

    // Switch to French
    const frBtn = page.getByTestId('lang-switch-fr');
    await expect(frBtn).toBeVisible();
    await frBtn.click();
    
    await page.waitForTimeout(500);
    await expect(html).toHaveAttribute('lang', /fr/);

    // Switch back to English
    const enBtn = page.getByTestId('lang-switch-en');
    await expect(enBtn).toBeVisible();
    await enBtn.click();
    
    await page.waitForTimeout(500);
    await expect(html).toHaveAttribute('lang', /en/);
  });
});
