# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\billing.spec.ts >> E2E: Billing & Upgrade >> L'utilisateur peut naviguer vers l'upgrade et voir les plans
- Location: tests\e2e\billing.spec.ts:4:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: /abonnement/i })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('heading', { name: /abonnement/i })

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]:
          - generic [ref=e6]:
            - heading "Subscription" [level=1] [ref=e7]:
              - img [ref=e8]
              - text: Subscription
            - paragraph [ref=e10]: Manage your plan and billing.
          - button [ref=e11]:
            - img [ref=e12]
        - generic [ref=e17]:
          - generic [ref=e18]:
            - heading "Current plan" [level=3] [ref=e19]
            - generic [ref=e20]: FREE
          - paragraph [ref=e22]: Free
        - generic [ref=e23]:
          - heading "AI Credits" [level=3] [ref=e25]:
            - img [ref=e26]
            - text: AI Credits
          - paragraph [ref=e29]: No credits data available.
        - generic [ref=e30]:
          - heading "Upgrade plan" [level=3] [ref=e32]
          - generic [ref=e33]:
            - generic [ref=e34]:
              - generic [ref=e35]:
                - generic [ref=e36]:
                  - paragraph [ref=e37]: Starter — $29/month
                  - paragraph [ref=e38]: 500 credits · 100 posts
                - button "Select" [ref=e39]
              - generic [ref=e40]:
                - generic [ref=e41]:
                  - paragraph [ref=e42]: Pro — $89/month
                  - paragraph [ref=e43]: 2,000 credits · 500 posts
                - button "Select" [ref=e44]
              - generic [ref=e45]:
                - generic [ref=e46]:
                  - paragraph [ref=e47]: Enterprise — $299/month
                  - paragraph [ref=e48]: 10,000 credits · Unlimited
                - button "Select" [ref=e49]
            - paragraph [ref=e50]: 14-day free trial · Secure payment via Stripe
    - navigation "Navigation mobile" [ref=e51]:
      - generic [ref=e52]:
        - link "Home" [ref=e53] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e54]
          - generic [ref=e59]: Home
        - link "Create" [ref=e60] [cursor=pointer]:
          - /url: /content
          - img [ref=e61]
          - generic [ref=e64]: Create
        - link "Calendar" [ref=e65] [cursor=pointer]:
          - /url: /calendar
          - img [ref=e66]
          - generic [ref=e68]: Calendar
        - link "Stats" [ref=e69] [cursor=pointer]:
          - /url: /analytics
          - img [ref=e70]
          - generic [ref=e72]: Stats
        - link "Viral" [ref=e73] [cursor=pointer]:
          - /url: /viral-predictor
          - img [ref=e74]
          - generic [ref=e76]: Viral
  - button "Open Next.js Dev Tools" [ref=e82] [cursor=pointer]:
    - img [ref=e83]
  - alert [ref=e86]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('E2E: Billing & Upgrade', () => {
  4  |   test('L\'utilisateur peut naviguer vers l\'upgrade et voir les plans', async ({ page }) => {
  5  |     await page.goto('/dashboard');
  6  |     
  7  |     // Navigation depuis le sidebar
  8  |     await page.goto('/billing');
  9  |     
> 10 |     await expect(page.getByRole('heading', { name: /abonnement/i })).toBeVisible();
     |                                                                      ^ Error: expect(locator).toBeVisible() failed
  11 | 
  12 |     // Vérification de la présence des plans (Free, Pro, Prestige)
  13 |     await expect(page.getByText(/Pro/i).first()).toBeVisible();
  14 |     await expect(page.getByText(/Prestige/i).first()).toBeVisible();
  15 | 
  16 |     // Vérification du bouton d'upgrade
  17 |     const upgradeBtns = page.getByRole('button', { name: /passer à pro|choisir ce plan/i });
  18 |     await expect(upgradeBtns.first()).toBeVisible();
  19 |   });
  20 | });
  21 | 
```