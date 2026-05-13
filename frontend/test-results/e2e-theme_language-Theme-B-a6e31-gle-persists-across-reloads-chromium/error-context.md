# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\theme_language.spec.ts >> Theme & Bilingual UI sanity >> light/dark toggle persists across reloads
- Location: tests\e2e\theme_language.spec.ts:11:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('theme-toggle')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByTestId('theme-toggle')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - navigation [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]: BoostxAI
        - generic [ref=e6]:
          - link "Se connecter" [ref=e7] [cursor=pointer]:
            - /url: /login
          - link "Démarrer gratuitement →" [ref=e8] [cursor=pointer]:
            - /url: /signup
    - generic [ref=e10]:
      - generic [ref=e11]:
        - img [ref=e12]
        - text: Plateforme IA Premium — Phase Beta
      - heading "Vous possédez votre marque. Nous la rendons impossible à ignorer." [level=1] [ref=e14]:
        - generic [ref=e15]: Vous possédez votre marque.
        - generic [ref=e16]: Nous la rendons impossible à ignorer.
      - paragraph [ref=e17]: La plateforme IA premium qui multiplie par 10 la visibilité de votre marque sur X. Conçue pour les champions africains.
      - generic [ref=e18]:
        - link "Démarrer gratuitement →" [ref=e19] [cursor=pointer]:
          - /url: /signup
        - link "Voir la démo" [ref=e20] [cursor=pointer]:
          - /url: /dashboard
      - generic [ref=e21]:
        - generic [ref=e22]: Djamo
        - generic [ref=e23]: Orange Sénégal
        - generic [ref=e24]: Thunes
        - generic [ref=e25]: LemFi
        - generic [ref=e26]: Yoco
    - generic [ref=e28]:
      - generic [ref=e29]:
        - paragraph [ref=e30]: +847%
        - paragraph [ref=e31]: Croissance followers
      - generic [ref=e32]:
        - paragraph [ref=e33]: 2.4M
        - paragraph [ref=e34]: Impressions/mois
      - generic [ref=e35]:
        - paragraph [ref=e36]: 94/100
        - paragraph [ref=e37]: Viral Score moyen
      - generic [ref=e38]:
        - paragraph [ref=e39]: < 3s
        - paragraph [ref=e40]: Génération contenu
    - generic [ref=e42]:
      - generic [ref=e43]:
        - heading "Tout ce dont votre marque a besoin" [level=2] [ref=e44]
        - paragraph [ref=e45]: Une plateforme complète, IA-native, conçue pour la croissance africaine.
      - generic [ref=e46]:
        - generic [ref=e47]:
          - img [ref=e49]
          - heading "Génération IA" [level=3] [ref=e51]
          - paragraph [ref=e52]: Créez du contenu viral en secondes grâce à notre IA entraînée sur les meilleures marques africaines.
        - generic [ref=e53]:
          - img [ref=e55]
          - heading "Viral Predictor" [level=3] [ref=e58]
          - paragraph [ref=e59]: Connaissez votre score viral avant de publier. 9 facteurs analysés en temps réel.
        - generic [ref=e60]:
          - img [ref=e62]
          - heading "Analytics Hub" [level=3] [ref=e64]
          - paragraph [ref=e65]: Mesurez l'impact de chaque post. Insights IA pour optimiser votre stratégie.
        - generic [ref=e66]:
          - img [ref=e68]
          - heading "Brand Safety" [level=3] [ref=e70]
          - paragraph [ref=e71]: Chaque contenu est validé contre votre voix de marque avant publication.
    - generic [ref=e75]:
      - heading "Rejoignez 500+ marques africaines qui dominent X." [level=2] [ref=e76]
      - paragraph [ref=e77]: 14 jours gratuits, sans carte bancaire.
      - link "Démarrer maintenant →" [ref=e78] [cursor=pointer]:
        - /url: /signup
    - contentinfo [ref=e79]:
      - generic [ref=e80]:
        - generic [ref=e81]: BoostxAI
        - generic [ref=e82]:
          - link "Confidentialité" [ref=e83] [cursor=pointer]:
            - /url: /privacy
          - link "CGU" [ref=e84] [cursor=pointer]:
            - /url: /terms
          - link "Contact" [ref=e85] [cursor=pointer]:
            - /url: "#"
  - button "Open Next.js Dev Tools" [ref=e91] [cursor=pointer]:
    - generic [ref=e94]:
      - text: Compiling
      - generic [ref=e95]:
        - generic [ref=e96]: .
        - generic [ref=e97]: .
        - generic [ref=e98]: .
  - alert [ref=e99]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * End‑to‑end test validating that the Light/Dark theme toggle works
  5  |  * and that the language switch (FR ↔ EN) is functional.
  6  |  */
  7  | 
  8  | test.describe('Theme & Bilingual UI sanity', () => {
  9  |   const baseUrl = 'http://localhost:3000/';
  10 | 
  11 |   test('light/dark toggle persists across reloads', async ({ page }) => {
  12 |     await page.goto(baseUrl);
  13 |     const toggle = page.getByTestId('theme-toggle');
> 14 |     await expect(toggle).toBeVisible();
     |                          ^ Error: expect(locator).toBeVisible() failed
  15 |     
  16 |     const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme') || 'light');
  17 |     await toggle.click();
  18 |     await page.waitForTimeout(500);
  19 |     
  20 |     const afterTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  21 |     expect(afterTheme).not.toBe(initialTheme);
  22 |     
  23 |     await page.reload();
  24 |     const persistedTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  25 |     expect(persistedTheme).toBe(afterTheme);
  26 |   });
  27 | 
  28 |   test('Bilingual switch EN → FR → EN', async ({ page }) => {
  29 |     await page.goto(baseUrl);
  30 |     
  31 |     // Default is English
  32 |     const html = page.locator('html');
  33 |     await expect(html).toHaveAttribute('lang', /en/);
  34 | 
  35 |     // Switch to French
  36 |     const frBtn = page.getByTestId('lang-switch-fr');
  37 |     await expect(frBtn).toBeVisible();
  38 |     await frBtn.click();
  39 |     
  40 |     await page.waitForTimeout(500);
  41 |     await expect(html).toHaveAttribute('lang', /fr/);
  42 | 
  43 |     // Switch back to English
  44 |     const enBtn = page.getByTestId('lang-switch-en');
  45 |     await expect(enBtn).toBeVisible();
  46 |     await enBtn.click();
  47 |     
  48 |     await page.waitForTimeout(500);
  49 |     await expect(html).toHaveAttribute('lang', /en/);
  50 |   });
  51 | });
  52 | 
```