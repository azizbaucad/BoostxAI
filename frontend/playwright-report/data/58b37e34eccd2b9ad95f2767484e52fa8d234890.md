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
    - complementary [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]: BoostxAI
        - button "Collapse" [ref=e6]:
          - img [ref=e7]
      - button "M My Brand" [ref=e10]:
        - generic [ref=e12]: M
        - generic [ref=e13]: My Brand
        - img [ref=e14]
      - button "Search… ⌘K" [ref=e17]:
        - img [ref=e18]
        - generic [ref=e21]: Search…
        - generic [ref=e22]: ⌘K
      - navigation [ref=e23]:
        - paragraph [ref=e24]: Navigation
        - link "Overview" [ref=e25] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e26]
          - generic [ref=e31]: Overview
        - link "Create content" [ref=e32] [cursor=pointer]:
          - /url: /content
          - img [ref=e33]
          - generic [ref=e36]: Create content
        - link "Calendar" [ref=e37] [cursor=pointer]:
          - /url: /calendar
          - img [ref=e38]
          - generic [ref=e40]: Calendar
        - link "Analytics" [ref=e41] [cursor=pointer]:
          - /url: /analytics
          - img [ref=e42]
          - generic [ref=e44]: Analytics
        - link "Viral Predictor" [ref=e45] [cursor=pointer]:
          - /url: /viral-predictor
          - img [ref=e46]
          - generic [ref=e48]: Viral Predictor
        - paragraph [ref=e50]: Workspace
        - link "Team" [ref=e51] [cursor=pointer]:
          - /url: /team
          - img [ref=e52]
          - generic [ref=e57]: Team
        - link "Settings" [ref=e58] [cursor=pointer]:
          - /url: /settings/brand-voice
          - img [ref=e59]
          - generic [ref=e62]: Settings
        - link "Billing" [ref=e63] [cursor=pointer]:
          - /url: /billing
          - img [ref=e64]
          - generic [ref=e66]: Billing
      - button "Language" [ref=e69]:
        - img [ref=e70]
        - generic [ref=e73]: Language
        - img [ref=e74]
      - generic [ref=e77] [cursor=pointer]:
        - generic [ref=e79]: —
        - generic [ref=e80]:
          - paragraph [ref=e81]: —
          - paragraph [ref=e82]: Starter · 0 credits
    - main [ref=e83]:
      - generic [ref=e84]:
        - generic [ref=e85]:
          - generic [ref=e86]:
            - heading "Subscription" [level=1] [ref=e87]:
              - img [ref=e88]
              - text: Subscription
            - paragraph [ref=e90]: Manage your plan and billing.
          - button [ref=e91]:
            - img [ref=e92]
        - generic [ref=e97]:
          - generic [ref=e98]:
            - heading "Current plan" [level=3] [ref=e99]
            - generic [ref=e100]: FREE
          - paragraph [ref=e102]: Free
        - generic [ref=e103]:
          - heading "AI Credits" [level=3] [ref=e105]:
            - img [ref=e106]
            - text: AI Credits
          - paragraph [ref=e109]: No credits data available.
        - generic [ref=e110]:
          - heading "Upgrade plan" [level=3] [ref=e112]
          - generic [ref=e113]:
            - generic [ref=e114]:
              - generic [ref=e115]:
                - generic [ref=e116]:
                  - paragraph [ref=e117]: Starter — $29/month
                  - paragraph [ref=e118]: 500 credits · 100 posts
                - button "Select" [ref=e119]
              - generic [ref=e120]:
                - generic [ref=e121]:
                  - paragraph [ref=e122]: Pro — $89/month
                  - paragraph [ref=e123]: 2,000 credits · 500 posts
                - button "Select" [ref=e124]
              - generic [ref=e125]:
                - generic [ref=e126]:
                  - paragraph [ref=e127]: Enterprise — $299/month
                  - paragraph [ref=e128]: 10,000 credits · Unlimited
                - button "Select" [ref=e129]
            - paragraph [ref=e130]: 14-day free trial · Secure payment via Stripe
  - button "Open Next.js Dev Tools" [ref=e136] [cursor=pointer]:
    - img [ref=e137]
  - alert [ref=e140]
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