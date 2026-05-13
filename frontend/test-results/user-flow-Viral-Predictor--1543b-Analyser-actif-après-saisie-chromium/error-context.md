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
          - heading "Viral Predictor" [level=1] [ref=e86]:
            - img [ref=e87]
            - text: Viral Predictor
          - paragraph [ref=e89]: Test your content before publishing — 9 factors analyzed in real time.
        - generic [ref=e90]:
          - generic [ref=e92]:
            - heading "Viral Predictor" [level=3] [ref=e94]
            - generic [ref=e95]:
              - textbox "Enter your content here..." [ref=e96]
              - generic [ref=e97]:
                - generic [ref=e98]:
                  - generic [ref=e99]:
                    - generic [ref=e100]: "Brand:"
                    - button "Djamo" [ref=e101]:
                      - text: Djamo
                      - img [ref=e102]
                  - generic [ref=e104]:
                    - generic [ref=e105]: "Language:"
                    - button "English" [ref=e106]:
                      - text: English
                      - img [ref=e107]
                - generic [ref=e109]: 0/280
              - button "Analyze now →" [disabled]:
                - img
                - text: Analyze now →
          - generic [ref=e113]:
            - img [ref=e115]
            - paragraph [ref=e117]: Enter content and click Analyze to see your viral score.
  - button "Open Next.js Dev Tools" [ref=e123] [cursor=pointer]:
    - generic [ref=e126]:
      - text: Compiling
      - generic [ref=e127]:
        - generic [ref=e128]: .
        - generic [ref=e129]: .
        - generic [ref=e130]: .
  - alert [ref=e131]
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