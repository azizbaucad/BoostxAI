# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: user-flow.spec.ts >> Viral Predictor — interaction >> bouton Analyser actif après saisie
- Location: tests\user-flow.spec.ts:201:7

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.pressSequentially: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByPlaceholder(/collez ou écrivez|paste or write/i)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e3]:
      - generic [ref=e4]:
        - generic [ref=e5]:
          - heading "Viral Predictor" [level=1] [ref=e6]:
            - img [ref=e7]
            - text: Viral Predictor
          - paragraph [ref=e9]: Test your content before publishing — 9 factors analyzed in real time.
        - generic [ref=e10]:
          - generic [ref=e12]:
            - heading "Viral Predictor" [level=3] [ref=e14]
            - generic [ref=e15]:
              - textbox "Enter your content here..." [ref=e16]
              - generic [ref=e17]:
                - generic [ref=e18]:
                  - generic [ref=e19]:
                    - generic [ref=e20]: "Brand:"
                    - button "Djamo" [ref=e21]:
                      - text: Djamo
                      - img [ref=e22]
                  - generic [ref=e24]:
                    - generic [ref=e25]: "Language:"
                    - button "English" [ref=e26]:
                      - text: English
                      - img [ref=e27]
                - generic [ref=e29]: 0/280
              - button "Analyze now →" [disabled]:
                - img
                - text: Analyze now →
          - generic [ref=e33]:
            - img [ref=e35]
            - paragraph [ref=e37]: Enter content and click Analyze to see your viral score.
    - navigation "Navigation mobile" [ref=e38]:
      - generic [ref=e39]:
        - link "Home" [ref=e40] [cursor=pointer]:
          - /url: /dashboard
          - img [ref=e41]
          - generic [ref=e46]: Home
        - link "Create" [ref=e47] [cursor=pointer]:
          - /url: /content
          - img [ref=e48]
          - generic [ref=e51]: Create
        - link "Calendar" [ref=e52] [cursor=pointer]:
          - /url: /calendar
          - img [ref=e53]
          - generic [ref=e55]: Calendar
        - link "Stats" [ref=e56] [cursor=pointer]:
          - /url: /analytics
          - img [ref=e57]
          - generic [ref=e59]: Stats
        - link "Viral" [ref=e60] [cursor=pointer]:
          - /url: /viral-predictor
          - img [ref=e62]
          - generic [ref=e64]: Viral
  - button "Open Next.js Dev Tools" [ref=e70] [cursor=pointer]:
    - img [ref=e71]
  - alert [ref=e74]
```

# Test source

```ts
  104 | 
  105 |   test("bottom nav est visible sur mobile", async ({ page }) => {
  106 |     await page.goto("/dashboard");
  107 |     const bottomNav = page.locator("nav[aria-label='Navigation mobile']");
  108 |     await expect(bottomNav).toBeVisible();
  109 |   });
  110 | 
  111 |   test("sidebar est cachée sur mobile", async ({ page }) => {
  112 |     await page.goto("/dashboard");
  113 |     const sidebar = page.locator("aside").first();
  114 |     await expect(sidebar).toBeHidden();
  115 |   });
  116 | });
  117 | 
  118 | // ─── 4. Pages clés dashboard — accessibilité et absence de 404 ──────────────
  119 | 
  120 | const DASHBOARD_PAGES: { path: string; heading: RegExp }[] = [
  121 |   { path: "/dashboard", heading: /bonjour|hello|dashboard/i },
  122 |   { path: "/analytics", heading: /analytics/i },
  123 |   { path: "/calendar", heading: /calendrier|calendar/i },
  124 |   { path: "/content", heading: /créateur de contenu|content creator/i },
  125 |   { path: "/viral-predictor", heading: /viral predictor/i },
  126 |   { path: "/settings/brand-voice", heading: /voix de marque|brand voice/i },
  127 |   { path: "/team", heading: /équipe|team/i },
  128 |   { path: "/billing", heading: /abonnement|billing|upgrade/i },
  129 | ];
  130 | 
  131 | test.describe("Pages dashboard — accessibilité et absence de 404", () => {
  132 |   for (const { path, heading } of DASHBOARD_PAGES) {
  133 |     test(`${path} — charge sans 404 et h1 présent`, async ({ page }) => {
  134 |       const notFounds = await collect404s(page);
  135 |       await page.goto(path);
  136 |       await page.waitForLoadState("load");
  137 | 
  138 |       expect(
  139 |         notFounds.filter((u) => !u.includes("_next/static")),
  140 |         `404 found on ${path}: ${notFounds.join(", ")}`
  141 |       ).toHaveLength(0);
  142 | 
  143 |       const h = page.getByRole("heading").filter({ hasText: heading }).first();
  144 |       await h.scrollIntoViewIfNeeded();
  145 |       await expect(h).toBeVisible();
  146 |     });
  147 |   }
  148 | });
  149 | 
  150 | // ─── 5. Pages auth & légales ─────────────────────────────────────────────────
  151 | 
  152 | const AUTH_LEGAL_PAGES: { path: string; heading: RegExp }[] = [
  153 |   { path: "/login", heading: /BoostxAI/i },
  154 |   { path: "/signup", heading: /BoostxAI/i },
  155 |   { path: "/privacy", heading: /politique de confidentialité|privacy policy/i },
  156 |   { path: "/terms", heading: /conditions générales|terms of service/i },
  157 | ];
  158 | 
  159 | test.describe("Pages auth & légales — accessibilité et absence de 404", () => {
  160 |   for (const { path, heading } of AUTH_LEGAL_PAGES) {
  161 |     test(`${path} — charge sans 404`, async ({ page }) => {
  162 |       const notFounds = await collect404s(page);
  163 |       await page.goto(path);
  164 |       await page.waitForLoadState("load");
  165 | 
  166 |       expect(
  167 |         notFounds.filter((u) => !u.includes("_next/static")),
  168 |         `404 found on ${path}: ${notFounds.join(", ")}`
  169 |       ).toHaveLength(0);
  170 | 
  171 |       await expect(page.getByText(heading).first()).toBeVisible();
  172 |     });
  173 |   }
  174 | 
  175 |   test("/login — formulaire email et mot de passe présents", async ({ page }) => {
  176 |     await page.goto("/login");
  177 |     await expect(page.locator('input[type="email"]')).toBeVisible();
  178 |     await expect(page.locator('input[type="password"]')).toBeVisible();
  179 |     await expect(page.getByRole("link", { name: /démarrer gratuitement|get started/i })).toBeVisible();
  180 |   });
  181 | 
  182 |   test("/signup — formulaire complet et badge essai gratuit", async ({ page }) => {
  183 |     await page.goto("/signup");
  184 |     await expect(page.locator('input[type="email"]')).toBeVisible();
  185 |     await expect(page.locator('input[type="password"]')).toBeVisible();
  186 |     await expect(page.getByText(/14 jours gratuits|14-day free trial/i)).toBeVisible();
  187 |     await expect(page.getByRole("link", { name: /cgu|terms/i })).toHaveAttribute("href", "/terms");
  188 |     await expect(page.getByRole("link", { name: /politique de confidentialité|privacy/i })).toHaveAttribute("href", "/privacy");
  189 |   });
  190 | });
  191 | 
  192 | // ─── 6. Viral Predictor — interaction de base ────────────────────────────────
  193 | 
  194 | test.describe("Viral Predictor — interaction", () => {
  195 |   test("bouton Analyser désactivé si contenu vide", async ({ page }) => {
  196 |     await page.goto("/viral-predictor");
  197 |     const btn = page.getByRole("button", { name: /analyser|analyze/i });
  198 |     await expect(btn).toBeDisabled();
  199 |   });
  200 | 
  201 |   test("bouton Analyser actif après saisie", async ({ page }) => {
  202 |     await page.goto("/viral-predictor");
  203 |     const textarea = page.getByPlaceholder(/collez ou écrivez|paste or write/i);
> 204 |     await textarea.pressSequentially("Test de contenu pour BoostxAI", { delay: 20 });
      |                    ^ Error: locator.pressSequentially: Test timeout of 30000ms exceeded.
  205 |     const btn = page.getByRole("button", { name: /analyser|analyze/i });
  206 |     await expect(btn).toBeEnabled();
  207 |   });
  208 | });
  209 | 
```