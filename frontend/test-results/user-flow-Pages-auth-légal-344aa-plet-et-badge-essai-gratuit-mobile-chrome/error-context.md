# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: user-flow.spec.ts >> Pages auth & légales — accessibilité et absence de 404 >> /signup — formulaire complet et badge essai gratuit
- Location: tests\user-flow.spec.ts:182:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/14 jours gratuits|14-day free trial/i)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByText(/14 jours gratuits|14-day free trial/i)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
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
        - textbox "aminata@djamo.com" [ref=e19]
      - generic [ref=e20]:
        - text: Brand name
        - textbox "Djamo" [ref=e21]
      - generic [ref=e22]:
        - text: Password
        - textbox "Min. 8 characters" [ref=e23]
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
  86  |     await expect(sidebar).toBeVisible();
  87  |   });
  88  | 
  89  |   test("bottom nav est cachée sur desktop", async ({ page }) => {
  90  |     await page.goto("/dashboard");
  91  |     const bottomNav = page.locator("nav[aria-label='Navigation mobile']");
  92  |     await expect(bottomNav).toBeHidden();
  93  |   });
  94  | 
  95  |   test("logo BoostxAI présent dans la sidebar", async ({ page }) => {
  96  |     await page.goto("/dashboard");
  97  |     const sidebar = page.locator("aside").first();
  98  |     await expect(sidebar.getByText(/BoostxAI/i)).toBeVisible();
  99  |   });
  100 | });
  101 | 
  102 | test.describe("Navigation — Mobile : Bottom Nav", () => {
  103 |   test.use({ viewport: { width: 390, height: 844 } });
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
> 186 |     await expect(page.getByText(/14 jours gratuits|14-day free trial/i)).toBeVisible();
      |                                                                          ^ Error: expect(locator).toBeVisible() failed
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
  204 |     await textarea.pressSequentially("Test de contenu pour BoostxAI", { delay: 20 });
  205 |     const btn = page.getByRole("button", { name: /analyser|analyze/i });
  206 |     await expect(btn).toBeEnabled();
  207 |   });
  208 | });
  209 | 
```