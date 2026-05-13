# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\onboarding.spec.ts >> E2E: Onboarding & Configuration >> L'utilisateur peut s'inscrire et configurer sa voix de marque
- Location: tests\e2e\onboarding.spec.ts:4:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /démarrer gratuitement/i })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e3]:
    - generic [ref=e4]:
      - link "BoostxAI" [ref=e5] [cursor=pointer]:
        - /url: /
        - generic [ref=e6]: BoostxAI
      - heading "Create your account" [level=1] [ref=e7]
      - generic [ref=e9]:
        - img [ref=e10]
        - text: 14 days free — no credit card required
    - generic [ref=e12]:
      - generic [ref=e13]:
        - generic [ref=e14]:
          - text: First name
          - textbox "Aminata" [ref=e15]
        - generic [ref=e16]:
          - text: Last name
          - textbox "Diallo" [ref=e17]
      - generic [ref=e18]:
        - text: Work email
        - textbox "aminata@djamo.com" [ref=e19]: test-onboarding@boostxai.com
      - generic [ref=e20]:
        - text: Brand name
        - textbox "Djamo" [ref=e21]
      - generic [ref=e22]:
        - text: Password
        - textbox "Min. 8 characters" [active] [ref=e23]: Password123!
      - button "Create my account →" [ref=e24]:
        - img [ref=e25]
        - text: Create my account →
      - paragraph [ref=e27]:
        - text: By signing up, you agree to our
        - link "Terms of Service" [ref=e28] [cursor=pointer]:
          - /url: /terms
        - text: and our
        - link "Privacy Policy" [ref=e29] [cursor=pointer]:
          - /url: /privacy
        - text: .
    - paragraph [ref=e30]:
      - text: Already have an account?
      - link "Sign in" [ref=e31] [cursor=pointer]:
        - /url: /login
  - button "Open Next.js Dev Tools" [ref=e37] [cursor=pointer]:
    - img [ref=e38]
  - alert [ref=e41]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('E2E: Onboarding & Configuration', () => {
  4  |   test('L\'utilisateur peut s\'inscrire et configurer sa voix de marque', async ({ page }) => {
  5  |     await page.goto('/signup');
  6  | 
  7  |     // 1. Inscription
  8  |     await page.fill('input[type="email"]', 'test-onboarding@boostxai.com');
  9  |     await page.fill('input[type="password"]', 'Password123!');
> 10 |     await page.getByRole('button', { name: /démarrer gratuitement/i }).click();
     |                                                                        ^ Error: locator.click: Test timeout of 30000ms exceeded.
  11 | 
  12 |     // Redirection vers le dashboard après inscription
  13 |     await page.waitForURL('**/dashboard');
  14 |     await expect(page.getByRole('heading', { name: /bonjour/i })).toBeVisible();
  15 | 
  16 |     // 2. Navigation vers la Configuration de la Voix de Marque
  17 |     await page.goto('/settings/brand-voice');
  18 |     await expect(page.getByRole('heading', { name: /voix de marque/i })).toBeVisible();
  19 | 
  20 |     // 3. Configuration des Sujets à Éviter
  21 |     const excludeInput = page.getByPlaceholder(/ajouter un sujet/i).first();
  22 |     if (await excludeInput.isVisible()) {
  23 |       await excludeInput.fill('Politique');
  24 |       await excludeInput.press('Enter');
  25 |       await expect(page.getByText('Politique')).toBeVisible();
  26 |     }
  27 |   });
  28 | });
  29 | 
```