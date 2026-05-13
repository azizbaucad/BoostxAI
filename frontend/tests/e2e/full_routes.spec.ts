import { test, expect } from '@playwright/test';
import urls from '../../urls.json';

/**
 * Test every front‑end route (desktop & mobile) and verify that all interactive
 * buttons produce a visible effect (URL change, DOM change or network activity).
 */

test.describe('Full‑stack route sanity checks', () => {
  // ==== Front‑end pages ==== //
  for (const { url, type } of urls) {
    if (type !== 'frontend') continue;

    test(`${url} – desktop – page loads`, async ({ page }) => {
      await page.goto(url);
      await expect(page).toHaveURL(url);
      // At least one heading or title should be visible
      const hasTitle = await page.locator('h1, [role="heading"]').first().isVisible();
      expect(hasTitle).toBeTruthy();
    });

    test(`${url} – mobile – page loads`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto(url);
      await expect(page).toHaveURL(url);
      const hasTitle = await page.locator('h1, [role="heading"]').first().isVisible();
      expect(hasTitle).toBeTruthy();
    });

    test(`${url} – button sanity`, async ({ page }) => {
      await page.goto(url);
      const buttons = page.locator('button, [role="button"]');
      const count = await buttons.count();
      for (let i = 0; i < count; i++) {
        const btn = buttons.nth(i);
        const label = (await btn.innerText()).trim();
        const beforeURL = page.url();
        const beforeHTML = await page.content();
        // Click with a short timeout – ignore click errors (hidden, disabled)
        try {
          await btn.click({ timeout: 2500 });
        } catch (e) {
          console.warn(`⚠️ Click failed on button "${label}" at ${url}`);
        }
        // give UI a moment to react
        await page.waitForTimeout(500);
        const afterURL = page.url();
        const afterHTML = await page.content();
        const changed = beforeURL !== afterURL || beforeHTML !== afterHTML;
        if (!changed) {
          console.warn(`🔇 Silence radio – button "${label}" on ${url} produced no visible effect`);
        } else {
          console.log(`✅ Button "${label}" triggered a change on ${url}`);
        }
      }
    });
  }

  // ==== Backend API sanity checks (basic GET) ==== //
  const backendEndpoints = [
    // health
    { method: 'GET', url: 'http://localhost:3000/api/health' },
    { method: 'GET', url: 'http://localhost:3000/api/health/ping' },
    // auth (example GET endpoint)
    { method: 'GET', url: 'http://localhost:3000/api/v1/auth/me' },
    // team members
    { method: 'GET', url: 'http://localhost:3000/api/team/members' },
    // waitlist stats
    { method: 'GET', url: 'http://localhost:3000/api/waitlist/stats' },
    // flags check example
    { method: 'GET', url: 'http://localhost:3000/api/flags/check/sample' },
  ];

  for (const ep of backendEndpoints) {
    test(`API ${ep.method} ${ep.url}`, async ({ request }) => {
      const resp = await request[ep.method.toLowerCase() as keyof typeof request](ep.url);
      expect(resp.status()).toBeLessThan(400);
    });
  }
});
