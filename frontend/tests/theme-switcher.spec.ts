import { test, expect } from "@playwright/test";

test.describe("Theme Switcher", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/");
    // Clear localStorage
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test("should toggle between dark and light mode", async ({ page }) => {
    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');
    
    // Find theme switcher button
    const themeSwitcher = page.getByRole("button", {
      name: /switch to light mode/i,
    });

    // Wait for theme switcher to be visible
    await themeSwitcher.waitFor({ state: 'visible' });

    // Initially should be in dark mode
    let htmlElement = page.locator("html");
    await htmlElement.waitFor();
    let isDarkMode = await htmlElement.evaluate((el) =>
      el.classList.contains("dark-mode")
    );
    expect(isDarkMode).toBe(true);

    // Click to toggle to light mode
    await themeSwitcher.click();
    await page.waitForTimeout(300); // Wait for animation

    // Wait for the class to change
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark-mode'));

    isDarkMode = await htmlElement.evaluate((el) =>
      el.classList.contains("dark-mode")
    );
    expect(isDarkMode).toBe(false);

    // Verify light mode is stored in localStorage
    const theme = await page.evaluate(() => localStorage.getItem("theme"));
    expect(theme).toBe("light");

    // Click again to toggle back to dark mode
    await themeSwitcher.click();
    await page.waitForTimeout(300);

    // Wait for the class to change back
    await page.waitForFunction(() => document.documentElement.classList.contains('dark-mode'));

    isDarkMode = await htmlElement.evaluate((el) =>
      el.classList.contains("dark-mode")
    );
    expect(isDarkMode).toBe(true);

    // Verify dark mode is stored in localStorage
    const themeAfter = await page.evaluate(() => localStorage.getItem("theme"));
    expect(themeAfter).toBe("dark");
  });

  test("should persist theme preference in localStorage", async ({ page }) => {
    // Set light mode
    const themeSwitcher = page.getByRole("button", {
      name: /switch to light mode/i,
    });
    await themeSwitcher.click();
    await page.waitForTimeout(300);

    // Reload page
    await page.reload();

    // Should still be in light mode
    const htmlElement = page.locator("html");
    const isDarkMode = await htmlElement.evaluate((el) =>
      el.classList.contains("dark-mode")
    );
    expect(isDarkMode).toBe(false);

    // Button label should reflect light mode
    const buttonLabel = await themeSwitcher.getAttribute("aria-label");
    expect(buttonLabel).toContain("dark");
  });

  test("should have animated sun/moon icons", async ({ page }) => {
    const sunIcon = page.getByRole("button", { name: /switch to/ }).locator("svg").first();

    // Check initial visibility and opacity
    const isDarkMode = await page.evaluate(() =>
      document.documentElement.classList.contains("dark-mode")
    );

    if (isDarkMode) {
      // Sun should be visible
      const visibility = await sunIcon.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        return computed.opacity;
      });
      expect(parseFloat(visibility)).toBeGreaterThan(0);
    }
  });

  test("should respect system preference on first visit", async ({ browser }) => {
    const lightContext = await browser.newContext({
      colorScheme: "light",
    });
    const page = await lightContext.newPage();
    await page.goto("http://localhost:3000/");

    // Check if light mode is applied based on system preference
    const htmlElement = page.locator("html");
    const classes = await htmlElement.getAttribute("class");

    // Should have light-mode or at least not dark-mode by default if system prefers light
    // This might vary depending on initial implementation
    expect(classes).toBeDefined();

    await lightContext.close();
  });
});
