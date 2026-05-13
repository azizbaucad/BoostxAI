# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\full_routes.spec.ts >> Full‑stack route sanity checks >> API GET http://localhost:3000/api/flags/check/sample
- Location: tests\e2e\full_routes.spec.ts:75:9

# Error details

```
Error: expect(received).toBeLessThan(expected)

Expected: < 400
Received:   404
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import urls from '../../urls.json';
  3  | 
  4  | /**
  5  |  * Test every front‑end route (desktop & mobile) and verify that all interactive
  6  |  * buttons produce a visible effect (URL change, DOM change or network activity).
  7  |  */
  8  | 
  9  | test.describe('Full‑stack route sanity checks', () => {
  10 |   // ==== Front‑end pages ==== //
  11 |   for (const { url, type } of urls) {
  12 |     if (type !== 'frontend') continue;
  13 | 
  14 |     test(`${url} – desktop – page loads`, async ({ page }) => {
  15 |       await page.goto(url);
  16 |       await expect(page).toHaveURL(url);
  17 |       // At least one heading or title should be visible
  18 |       const hasTitle = await page.locator('h1, [role="heading"]').first().isVisible();
  19 |       expect(hasTitle).toBeTruthy();
  20 |     });
  21 | 
  22 |     test(`${url} – mobile – page loads`, async ({ page }) => {
  23 |       await page.setViewportSize({ width: 375, height: 667 });
  24 |       await page.goto(url);
  25 |       await expect(page).toHaveURL(url);
  26 |       const hasTitle = await page.locator('h1, [role="heading"]').first().isVisible();
  27 |       expect(hasTitle).toBeTruthy();
  28 |     });
  29 | 
  30 |     test(`${url} – button sanity`, async ({ page }) => {
  31 |       await page.goto(url);
  32 |       const buttons = page.locator('button, [role="button"]');
  33 |       const count = await buttons.count();
  34 |       for (let i = 0; i < count; i++) {
  35 |         const btn = buttons.nth(i);
  36 |         const label = (await btn.innerText()).trim();
  37 |         const beforeURL = page.url();
  38 |         const beforeHTML = await page.content();
  39 |         // Click with a short timeout – ignore click errors (hidden, disabled)
  40 |         try {
  41 |           await btn.click({ timeout: 2500 });
  42 |         } catch (e) {
  43 |           console.warn(`⚠️ Click failed on button "${label}" at ${url}`);
  44 |         }
  45 |         // give UI a moment to react
  46 |         await page.waitForTimeout(500);
  47 |         const afterURL = page.url();
  48 |         const afterHTML = await page.content();
  49 |         const changed = beforeURL !== afterURL || beforeHTML !== afterHTML;
  50 |         if (!changed) {
  51 |           console.warn(`🔇 Silence radio – button "${label}" on ${url} produced no visible effect`);
  52 |         } else {
  53 |           console.log(`✅ Button "${label}" triggered a change on ${url}`);
  54 |         }
  55 |       }
  56 |     });
  57 |   }
  58 | 
  59 |   // ==== Backend API sanity checks (basic GET) ==== //
  60 |   const backendEndpoints = [
  61 |     // health
  62 |     { method: 'GET', url: 'http://localhost:3000/api/health' },
  63 |     { method: 'GET', url: 'http://localhost:3000/api/health/ping' },
  64 |     // auth (example GET endpoint)
  65 |     { method: 'GET', url: 'http://localhost:3000/api/v1/auth/me' },
  66 |     // team members
  67 |     { method: 'GET', url: 'http://localhost:3000/api/team/members' },
  68 |     // waitlist stats
  69 |     { method: 'GET', url: 'http://localhost:3000/api/waitlist/stats' },
  70 |     // flags check example
  71 |     { method: 'GET', url: 'http://localhost:3000/api/flags/check/sample' },
  72 |   ];
  73 | 
  74 |   for (const ep of backendEndpoints) {
  75 |     test(`API ${ep.method} ${ep.url}`, async ({ request }) => {
  76 |       const resp = await request[ep.method.toLowerCase() as keyof typeof request](ep.url);
> 77 |       expect(resp.status()).toBeLessThan(400);
     |                             ^ Error: expect(received).toBeLessThan(expected)
  78 |     });
  79 |   }
  80 | });
  81 | 
```