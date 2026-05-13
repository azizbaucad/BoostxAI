# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\calendar-buttons.spec.ts >> Calendar page button sanity check >> all buttons should produce some effect when clicked
- Location: tests\e2e\calendar-buttons.spec.ts:18:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForTimeout: Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]:
          - generic [ref=e6]:
            - heading "Calendrier Éditorial" [level=1] [ref=e7]:
              - img [ref=e8]
              - text: Calendrier Éditorial
            - generic [ref=e10]:
              - button "Mois précédent" [ref=e11]:
                - img [ref=e12]
              - button "MAI 2026" [ref=e14]
              - button "Mois suivant" [ref=e15]:
                - img [ref=e16]
          - generic [ref=e18]:
            - button "Export CSV" [ref=e19]:
              - img [ref=e20]
              - text: Export CSV
            - button "Planifier" [ref=e23]:
              - img [ref=e24]
              - text: Planifier
        - generic [ref=e25]:
          - generic [ref=e26]:
            - generic [ref=e27]: LUN
            - generic [ref=e28]: MAR
            - generic [ref=e29]: MER
            - generic [ref=e30]: JEU
            - generic [ref=e31]: VEN
            - generic [ref=e32]: SAM
            - generic [ref=e33]: DIM
          - generic [ref=e34]:
            - generic [ref=e48] [cursor=pointer]:
              - generic [ref=e49]: "1"
              - button [ref=e50]:
                - img [ref=e51]
            - generic [ref=e53] [cursor=pointer]:
              - generic [ref=e54]: "2"
              - button [ref=e55]:
                - img [ref=e56]
            - generic [ref=e58] [cursor=pointer]:
              - generic [ref=e59]: "3"
              - button [ref=e60]:
                - img [ref=e61]
            - generic [ref=e63] [cursor=pointer]:
              - generic [ref=e64]: "4"
              - button [ref=e65]:
                - img [ref=e66]
            - generic [ref=e68] [cursor=pointer]:
              - generic [ref=e69]: "5"
              - button [ref=e70]:
                - img [ref=e71]
            - generic [ref=e73] [cursor=pointer]:
              - generic [ref=e74]: "6"
              - button [ref=e75]:
                - img [ref=e76]
            - generic [ref=e78] [cursor=pointer]:
              - generic [ref=e79]: "7"
              - button [ref=e80]:
                - img [ref=e81]
            - generic [ref=e83] [cursor=pointer]:
              - generic [ref=e84]: "8"
              - button [ref=e85]:
                - img [ref=e86]
            - generic [ref=e88] [cursor=pointer]:
              - generic [ref=e89]: "9"
              - button [ref=e90]:
                - img [ref=e91]
            - generic [ref=e93] [cursor=pointer]:
              - generic [ref=e94]: "10"
              - button [ref=e95]:
                - img [ref=e96]
            - generic [ref=e98] [cursor=pointer]:
              - generic [ref=e99]: "11"
              - button [ref=e100]:
                - img [ref=e101]
            - generic [ref=e103] [cursor=pointer]:
              - generic [ref=e104]: "12"
              - button [ref=e105]:
                - img [ref=e106]
            - generic [ref=e108] [cursor=pointer]:
              - generic [ref=e109]: "13"
              - button [ref=e110]:
                - img [ref=e111]
            - generic [ref=e113] [cursor=pointer]:
              - generic [ref=e114]: "14"
              - button [ref=e115]:
                - img [ref=e116]
            - generic [ref=e117] [cursor=pointer]:
              - generic [ref=e118]:
                - generic [ref=e119]: "15"
                - button [ref=e120]:
                  - img [ref=e121]
              - generic [ref=e123]:
                - generic [ref=e126]: 8h00
                - text: Thread
                - generic [ref=e127]: · 78
            - generic [ref=e129] [cursor=pointer]:
              - generic [ref=e130]: "16"
              - button [active] [ref=e131]:
                - img [ref=e132]
            - generic [ref=e134] [cursor=pointer]:
              - generic [ref=e135]: "17"
              - button [ref=e136]:
                - img [ref=e137]
            - generic [ref=e138] [cursor=pointer]:
              - generic [ref=e139]:
                - generic [ref=e140]: "18"
                - button [ref=e141]:
                  - img [ref=e142]
              - generic [ref=e144]:
                - generic [ref=e147]: 13h00
                - text: Post
                - generic [ref=e148]: · 84
            - generic [ref=e150] [cursor=pointer]:
              - generic [ref=e151]: "19"
              - button [ref=e152]:
                - img [ref=e153]
            - generic [ref=e155] [cursor=pointer]:
              - generic [ref=e156]: "20"
              - button [ref=e157]:
                - img [ref=e158]
            - generic [ref=e160] [cursor=pointer]:
              - generic [ref=e161]: "21"
              - button [ref=e162]:
                - img [ref=e163]
            - generic [ref=e164] [cursor=pointer]:
              - generic [ref=e165]:
                - generic [ref=e166]: "22"
                - button [ref=e167]:
                  - img [ref=e168]
              - generic [ref=e170]:
                - generic [ref=e173]: 18h30
                - text: Carrousel
            - generic [ref=e175] [cursor=pointer]:
              - generic [ref=e176]: "23"
              - button [ref=e177]:
                - img [ref=e178]
            - generic [ref=e180] [cursor=pointer]:
              - generic [ref=e181]: "24"
              - button [ref=e182]:
                - img [ref=e183]
            - generic [ref=e184] [cursor=pointer]:
              - generic [ref=e185]:
                - generic [ref=e186]: "25"
                - button [ref=e187]:
                  - img [ref=e188]
              - generic [ref=e189]:
                - generic [ref=e190]:
                  - generic [ref=e193]: 8h00
                  - text: Post
                - generic [ref=e194]:
                  - generic [ref=e197]: 20h00
                  - text: Thread
            - generic [ref=e199] [cursor=pointer]:
              - generic [ref=e200]: "26"
              - button [ref=e201]:
                - img [ref=e202]
            - generic [ref=e204] [cursor=pointer]:
              - generic [ref=e205]: "27"
              - button [ref=e206]:
                - img [ref=e207]
            - generic [ref=e208] [cursor=pointer]:
              - generic [ref=e209]:
                - generic [ref=e210]: "28"
                - button [ref=e211]:
                  - img [ref=e212]
              - generic [ref=e214]:
                - generic [ref=e217]: 18h30
                - text: Thread
            - generic [ref=e219] [cursor=pointer]:
              - generic [ref=e220]: "29"
              - button [ref=e221]:
                - img [ref=e222]
            - generic [ref=e224] [cursor=pointer]:
              - generic [ref=e225]: "30"
              - button [ref=e226]:
                - img [ref=e227]
            - generic [ref=e229] [cursor=pointer]:
              - generic [ref=e230]: "31"
              - button [ref=e231]:
                - img [ref=e232]
    - navigation "Navigation mobile" [ref=e233]:
      - generic [ref=e234]:
        - link "Home" [ref=e235] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e236]
          - generic [ref=e241]: Home
        - link "Create" [ref=e242] [cursor=pointer]:
          - /url: /content
          - img [ref=e243]
          - generic [ref=e246]: Create
        - link "Calendar" [ref=e247] [cursor=pointer]:
          - /url: /calendar
          - img [ref=e249]
          - generic [ref=e251]: Calendar
        - link "Stats" [ref=e252] [cursor=pointer]:
          - /url: /analytics
          - img [ref=e253]
          - generic [ref=e255]: Stats
        - link "Viral" [ref=e256] [cursor=pointer]:
          - /url: /viral-predictor
          - img [ref=e257]
          - generic [ref=e259]: Viral
  - generic:
    - generic [ref=e261]:
      - img [ref=e262]
      - generic [ref=e264]:
        - paragraph [ref=e265]: Ajouter
        - paragraph [ref=e266]: Add post not implemented yet
      - button "Fermer" [ref=e267]:
        - img [ref=e268]
    - generic [ref=e272]:
      - img [ref=e273]
      - generic [ref=e275]:
        - paragraph [ref=e276]: Ajouter
        - paragraph [ref=e277]: Add post not implemented yet
      - button "Fermer" [ref=e278]:
        - img [ref=e279]
    - generic [ref=e283]:
      - img [ref=e284]
      - generic [ref=e286]:
        - paragraph [ref=e287]: Ajouter
        - paragraph [ref=e288]: Add post not implemented yet
      - button "Fermer" [ref=e289]:
        - img [ref=e290]
    - generic [ref=e294]:
      - img [ref=e295]
      - generic [ref=e297]:
        - paragraph [ref=e298]: Ajouter
        - paragraph [ref=e299]: Add post not implemented yet
      - button "Fermer" [ref=e300]:
        - img [ref=e301]
    - generic [ref=e305]:
      - img [ref=e306]
      - generic [ref=e308]:
        - paragraph [ref=e309]: Ajouter
        - paragraph [ref=e310]: Add post not implemented yet
      - button "Fermer" [ref=e311]:
        - img [ref=e312]
  - button "Open Next.js Dev Tools" [ref=e320] [cursor=pointer]:
    - img [ref=e321]
  - alert [ref=e324]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * End‑to‑end test that verifies every interactive button on the /calendar page
  5  |  * actually triggers a visual or navigation change. If a button click results in
  6  |  * no observable effect (no URL change, no new DOM element, no network request),
  7  |  * the test will emit a warning so it can be reported.
  8  |  */
  9  | test.describe('Calendar page button sanity check', () => {
  10 |   test.beforeEach(async ({ page }) => {
  11 |     // Ensure the app is running and the calendar page is reachable
  12 |     await page.goto('http://localhost:3000/calendar');
  13 |     await expect(page).toHaveURL(/\/calendar/);
  14 |     // Wait for the main content to load
  15 |     await expect(page.locator('h1')).toBeVisible();
  16 |   });
  17 | 
  18 |   test('all buttons should produce some effect when clicked', async ({ page }) => {
  19 |     // Grab all button elements (including those with role="button")
  20 |     const buttons = page.locator('button, [role="button"]');
  21 |     const count = await buttons.count();
  22 |     console.log(`Found ${count} button(s) on the calendar page`);
  23 | 
  24 |     for (let i = 0; i < count; i++) {
  25 |       const button = buttons.nth(i);
  26 |       const buttonText = await button.innerText();
  27 |       console.log(`\n▶ Clicking button #${i + 1}: "${buttonText.trim()}"`);
  28 | 
  29 |       // Record current URL and DOM snapshot before click
  30 |       const urlBefore = page.url();
  31 |       const bodyHTMLBefore = await page.content();
  32 | 
  33 |       // Click the button; allow any possible navigation or async work
  34 |       await button.click({ timeout: 3000 }).catch(() => {
  35 |         // If click throws (e.g., element is hidden), record it as a failure
  36 |         console.warn(`⚠️ Click on button "${buttonText}" failed (maybe not clickable)`);
  37 |       });
  38 | 
  39 |       // Small wait for possible UI changes
> 40 |       await page.waitForTimeout(500);
     |                  ^ Error: page.waitForTimeout: Test timeout of 30000ms exceeded.
  41 | 
  42 |       const urlAfter = page.url();
  43 |       const bodyHTMLAfter = await page.content();
  44 | 
  45 |       const urlChanged = urlBefore !== urlAfter;
  46 |       const domChanged = bodyHTMLBefore !== bodyHTMLAfter;
  47 | 
  48 |       if (!urlChanged && !domChanged) {
  49 |         // No observable change – flag as a warning for manual review
  50 |         console.warn(`🔇 Button "${buttonText}" produced no visible effect (radio silence)`);
  51 |         // Still pass the test but surface the warning via a soft assertion
  52 |         await expect(true).toBeTruthy(); // placeholder to keep test passing
  53 |       } else {
  54 |         console.log(`✅ Button "${buttonText}" triggered a change (URL changed: ${urlChanged})`);
  55 |       }
  56 |     }
  57 |   });
  58 | });
  59 | 
```