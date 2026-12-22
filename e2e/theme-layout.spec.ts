import { expect, test } from "@playwright/test";

test.describe("Theme & Layout", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/overview");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("switches theme stylesheet and toggles dark mode with updated computed styles", async ({
    page,
  }) => {
    const initialBg = await page.evaluate(() =>
      getComputedStyle(document.body).backgroundColor,
    );
    const initialTheme = await page.evaluate(
      () => document.documentElement.dataset.uiTheme ?? "",
    );

    // Switch theme stylesheet to High Contrast (wcag)
    await page.getByTitle("Theme stylesheet").click();
    await page.getByRole("option", { name: /High Contrast/i }).click();

    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.uiTheme ?? ""),
      )
      .toBe("high-contrast");
    expect(initialTheme).not.toBe("high-contrast");

    // Toggle dark mode
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe("dark");

    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).not.toBe(initialBg);

    // Toggle back to light mode
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe("light");
  });

  test("collapses and expands the sidebar cleanly", async ({ page }) => {
    const searchBox = page.getByRole("searchbox", { name: "Find component" });
    await expect(searchBox).toBeVisible();

    await page.getByTitle("Collapse sidebar").click();
    await expect(page.getByTitle("Expand sidebar")).toBeVisible();

    await page.getByTitle("Expand sidebar").click();
    await expect(page.getByTitle("Collapse sidebar")).toBeVisible();
    await expect(searchBox).toBeVisible();
  });
});
