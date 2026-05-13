import { test, expect, type Page } from "@playwright/test";

// ─── Helpers ────────────────────────────────────────────────────────────────

async function collectPageErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

async function collect404s(page: Page): Promise<string[]> {
  const notFounds: string[] = [];
  page.on("response", (res) => {
    if (res.status() === 404) notFounds.push(res.url());
  });
  return notFounds;
}

// ─── 1. Landing Page ────────────────────────────────────────────────────────

test.describe("Landing Page", () => {
  test("charge correctement et affiche le titre BoostxAI", async ({ page }) => {
    const errors = await collectPageErrors(page);
    await page.goto("/");
    await expect(page).toHaveTitle(/BoostxAI/i);
    await expect(page.getByText("BoostxAI").first()).toBeVisible();
    await expect(page.getByText(/impossible à ignorer|impossible to ignore/i).first()).toBeVisible();
    expect(errors).toHaveLength(0);
  });

  test("bouton CTA principal visible et cliquable", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByRole("link", { name: /démarrer gratuitement|get started/i }).first();
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute("href", "/signup");
  });

  test("section stats affiche les 4 métriques", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("+847%")).toBeVisible();
    await expect(page.getByText("2.4M")).toBeVisible();
    await expect(page.getByText("94/100")).toBeVisible();
    await expect(page.getByText("< 3s")).toBeVisible();
  });

  test("aucun lien 404 sur la landing", async ({ page }) => {
    const notFounds = await collect404s(page);
    await page.goto("/");
    await page.waitForLoadState("load");
    expect(notFounds).toHaveLength(0);
  });

  test("liens footer pointent vers /privacy et /terms", async ({ page }) => {
    await page.goto("/");
    const privacyLink = page.getByRole("link", { name: /confidentialité|privacy/i });
    const termsLink = page.getByRole("link", { name: /cgu|terms/i });
    await expect(privacyLink).toHaveAttribute("href", "/privacy");
    await expect(termsLink).toHaveAttribute("href", "/terms");
  });
});

// ─── 2. Navigation Landing → Dashboard ──────────────────────────────────────

test.describe("Navigation vers le Dashboard", () => {
  test('bouton "Voir la démo" navigue vers /dashboard', async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /voir la démo|view demo/i }).click();
    await page.waitForURL("**/dashboard");
    await expect(page).toHaveURL("/dashboard");
  });

  test("Dashboard charge avec un titre visible", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /bonjour|hello|dashboard/i })).toBeVisible();
  });
});

// ─── 3. Sidebar (desktop) & Bottom Nav (mobile) ─────────────────────────────

test.describe("Navigation — Desktop : Sidebar", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("sidebar est visible sur desktop", async ({ page }) => {
    await page.goto("/dashboard");
    const sidebar = page.locator("aside").first();
    await expect(sidebar).toBeVisible();
  });

  test("bottom nav est cachée sur desktop", async ({ page }) => {
    await page.goto("/dashboard");
    const bottomNav = page.locator("nav[aria-label='Navigation mobile']");
    await expect(bottomNav).toBeHidden();
  });

  test("logo BoostxAI présent dans la sidebar", async ({ page }) => {
    await page.goto("/dashboard");
    const sidebar = page.locator("aside").first();
    await expect(sidebar.getByText(/BoostxAI/i)).toBeVisible();
  });
});

test.describe("Navigation — Mobile : Bottom Nav", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("bottom nav est visible sur mobile", async ({ page }) => {
    await page.goto("/dashboard");
    const bottomNav = page.locator("nav[aria-label='Navigation mobile']");
    await expect(bottomNav).toBeVisible();
  });

  test("sidebar est cachée sur mobile", async ({ page }) => {
    await page.goto("/dashboard");
    const sidebar = page.locator("aside").first();
    await expect(sidebar).toBeHidden();
  });
});

// ─── 4. Pages clés dashboard — accessibilité et absence de 404 ──────────────

const DASHBOARD_PAGES: { path: string; heading: RegExp }[] = [
  { path: "/dashboard", heading: /bonjour|hello|dashboard/i },
  { path: "/analytics", heading: /analytics/i },
  { path: "/calendar", heading: /calendrier|calendar/i },
  { path: "/content", heading: /créateur de contenu|content creator/i },
  { path: "/viral-predictor", heading: /viral predictor/i },
  { path: "/settings/brand-voice", heading: /voix de marque|brand voice/i },
  { path: "/team", heading: /équipe|team/i },
  { path: "/billing", heading: /abonnement|billing|upgrade/i },
];

test.describe("Pages dashboard — accessibilité et absence de 404", () => {
  for (const { path, heading } of DASHBOARD_PAGES) {
    test(`${path} — charge sans 404 et h1 présent`, async ({ page }) => {
      const notFounds = await collect404s(page);
      await page.goto(path);
      await page.waitForLoadState("load");

      expect(
        notFounds.filter((u) => !u.includes("_next/static")),
        `404 found on ${path}: ${notFounds.join(", ")}`
      ).toHaveLength(0);

      const h = page.getByRole("heading").filter({ hasText: heading }).first();
      await h.scrollIntoViewIfNeeded();
      await expect(h).toBeVisible();
    });
  }
});

// ─── 5. Pages auth & légales ─────────────────────────────────────────────────

const AUTH_LEGAL_PAGES: { path: string; heading: RegExp }[] = [
  { path: "/login", heading: /BoostxAI/i },
  { path: "/signup", heading: /BoostxAI/i },
  { path: "/privacy", heading: /politique de confidentialité|privacy policy/i },
  { path: "/terms", heading: /conditions générales|terms of service/i },
];

test.describe("Pages auth & légales — accessibilité et absence de 404", () => {
  for (const { path, heading } of AUTH_LEGAL_PAGES) {
    test(`${path} — charge sans 404`, async ({ page }) => {
      const notFounds = await collect404s(page);
      await page.goto(path);
      await page.waitForLoadState("load");

      expect(
        notFounds.filter((u) => !u.includes("_next/static")),
        `404 found on ${path}: ${notFounds.join(", ")}`
      ).toHaveLength(0);

      await expect(page.getByText(heading).first()).toBeVisible();
    });
  }

  test("/login — formulaire email et mot de passe présents", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole("link", { name: /démarrer gratuitement|get started/i })).toBeVisible();
  });

  test("/signup — formulaire complet et badge essai gratuit", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByText(/14 jours gratuits|14-day free trial/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /cgu|terms/i })).toHaveAttribute("href", "/terms");
    await expect(page.getByRole("link", { name: /politique de confidentialité|privacy/i })).toHaveAttribute("href", "/privacy");
  });
});

// ─── 6. Viral Predictor — interaction de base ────────────────────────────────

test.describe("Viral Predictor — interaction", () => {
  test("bouton Analyser désactivé si contenu vide", async ({ page }) => {
    await page.goto("/viral-predictor");
    const btn = page.getByRole("button", { name: /analyser|analyze/i });
    await expect(btn).toBeDisabled();
  });

  test("bouton Analyser actif après saisie", async ({ page }) => {
    await page.goto("/viral-predictor");
    const textarea = page.getByPlaceholder(/collez ou écrivez|paste or write/i);
    await textarea.pressSequentially("Test de contenu pour BoostxAI", { delay: 20 });
    const btn = page.getByRole("button", { name: /analyser|analyze/i });
    await expect(btn).toBeEnabled();
  });
});
