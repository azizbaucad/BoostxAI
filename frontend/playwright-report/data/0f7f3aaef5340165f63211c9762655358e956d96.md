# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: theme-switcher.spec.ts >> Theme Switcher >> should persist theme preference in localStorage
- Location: tests\theme-switcher.spec.ts:64:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /switch to light mode/i })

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
  1   | import { test, expect } from "@playwright/test";
  2   | 
  3   | test.describe("Theme Switcher", () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     await page.goto("http://localhost:3000/");
  6   |     // Clear localStorage
  7   |     await page.evaluate(() => localStorage.clear());
  8   |     await page.reload();
  9   |   });
  10  | 
  11  |   test("should toggle between dark and light mode", async ({ page }) => {
  12  |     // Wait for page to be fully loaded
  13  |     await page.waitForLoadState('networkidle');
  14  |     
  15  |     // Find theme switcher button
  16  |     const themeSwitcher = page.getByRole("button", {
  17  |       name: /switch to light mode/i,
  18  |     });
  19  | 
  20  |     // Wait for theme switcher to be visible
  21  |     await themeSwitcher.waitFor({ state: 'visible' });
  22  | 
  23  |     // Initially should be in dark mode
  24  |     let htmlElement = page.locator("html");
  25  |     await htmlElement.waitFor();
  26  |     let isDarkMode = await htmlElement.evaluate((el) =>
  27  |       el.classList.contains("dark-mode")
  28  |     );
  29  |     expect(isDarkMode).toBe(true);
  30  | 
  31  |     // Click to toggle to light mode
  32  |     await themeSwitcher.click();
  33  |     await page.waitForTimeout(300); // Wait for animation
  34  | 
  35  |     // Wait for the class to change
  36  |     await page.waitForFunction(() => !document.documentElement.classList.contains('dark-mode'));
  37  | 
  38  |     isDarkMode = await htmlElement.evaluate((el) =>
  39  |       el.classList.contains("dark-mode")
  40  |     );
  41  |     expect(isDarkMode).toBe(false);
  42  | 
  43  |     // Verify light mode is stored in localStorage
  44  |     const theme = await page.evaluate(() => localStorage.getItem("theme"));
  45  |     expect(theme).toBe("light");
  46  | 
  47  |     // Click again to toggle back to dark mode
  48  |     await themeSwitcher.click();
  49  |     await page.waitForTimeout(300);
  50  | 
  51  |     // Wait for the class to change back
  52  |     await page.waitForFunction(() => document.documentElement.classList.contains('dark-mode'));
  53  | 
  54  |     isDarkMode = await htmlElement.evaluate((el) =>
  55  |       el.classList.contains("dark-mode")
  56  |     );
  57  |     expect(isDarkMode).toBe(true);
  58  | 
  59  |     // Verify dark mode is stored in localStorage
  60  |     const themeAfter = await page.evaluate(() => localStorage.getItem("theme"));
  61  |     expect(themeAfter).toBe("dark");
  62  |   });
  63  | 
  64  |   test("should persist theme preference in localStorage", async ({ page }) => {
  65  |     // Set light mode
  66  |     const themeSwitcher = page.getByRole("button", {
  67  |       name: /switch to light mode/i,
  68  |     });
> 69  |     await themeSwitcher.click();
      |                         ^ Error: locator.click: Test timeout of 30000ms exceeded.
  70  |     await page.waitForTimeout(300);
  71  | 
  72  |     // Reload page
  73  |     await page.reload();
  74  | 
  75  |     // Should still be in light mode
  76  |     const htmlElement = page.locator("html");
  77  |     const isDarkMode = await htmlElement.evaluate((el) =>
  78  |       el.classList.contains("dark-mode")
  79  |     );
  80  |     expect(isDarkMode).toBe(false);
  81  | 
  82  |     // Button label should reflect light mode
  83  |     const buttonLabel = await themeSwitcher.getAttribute("aria-label");
  84  |     expect(buttonLabel).toContain("dark");
  85  |   });
  86  | 
  87  |   test("should have animated sun/moon icons", async ({ page }) => {
  88  |     const sunIcon = page.getByRole("button", { name: /switch to/ }).locator("svg").first();
  89  | 
  90  |     // Check initial visibility and opacity
  91  |     const isDarkMode = await page.evaluate(() =>
  92  |       document.documentElement.classList.contains("dark-mode")
  93  |     );
  94  | 
  95  |     if (isDarkMode) {
  96  |       // Sun should be visible
  97  |       const visibility = await sunIcon.evaluate((el) => {
  98  |         const computed = window.getComputedStyle(el);
  99  |         return computed.opacity;
  100 |       });
  101 |       expect(parseFloat(visibility)).toBeGreaterThan(0);
  102 |     }
  103 |   });
  104 | 
  105 |   test("should respect system preference on first visit", async ({ browser }) => {
  106 |     const lightContext = await browser.newContext({
  107 |       colorScheme: "light",
  108 |     });
  109 |     const page = await lightContext.newPage();
  110 |     await page.goto("http://localhost:3000/");
  111 | 
  112 |     // Check if light mode is applied based on system preference
  113 |     const htmlElement = page.locator("html");
  114 |     const classes = await htmlElement.getAttribute("class");
  115 | 
  116 |     // Should have light-mode or at least not dark-mode by default if system prefers light
  117 |     // This might vary depending on initial implementation
  118 |     expect(classes).toBeDefined();
  119 | 
  120 |     await lightContext.close();
  121 |   });
  122 | });
  123 | 
```