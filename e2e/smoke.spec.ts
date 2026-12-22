import { expect, test } from "@playwright/test";

const CORE_ROUTES: { path: string; heading: RegExp }[] = [
  { path: "/overview", heading: /devs ui|overview/i },
  { path: "/fundamentals/typography", heading: /typography/i },
  { path: "/layout/dialog", heading: /^dialog$/i },
  { path: "/feedback/toasts", heading: /toasts/i },
  { path: "/navigation/tabs", heading: /^tabs$/i },
  { path: "/data/data-grid", heading: /datagrid/i },
  { path: "/forms/button", heading: /^button$/i },
  { path: "/validators/required-validator", heading: /requiredvalidator/i },
  { path: "/visualization/chart", heading: /^chart$/i },
  { path: "/ai/chat", heading: /^chat$/i },
];

test.describe("Preview smoke", () => {
  test("renders core category routes with visible h1 and zero runtime errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    for (const route of CORE_ROUTES) {
      await page.goto(route.path);
      const heading = page.getByRole("heading", { level: 1 }).first();
      await expect(heading).toBeVisible();
      await expect(heading).toHaveText(route.heading);
    }

    expect(consoleErrors, "Unexpected console.error messages").toEqual([]);
    expect(pageErrors, "Unexpected uncaught page errors").toEqual([]);
  });

  test("navigates via sidebar menu groups", async ({ page }) => {
    await page.goto("/overview");

    await page.getByRole("button", { name: "Layout" }).click();
    await page.getByRole("link", { name: "Dialog", exact: true }).click();

    await expect(page).toHaveURL(/\/layout\/dialog$/);
    await expect(page.getByRole("heading", { level: 1, name: "Dialog" })).toBeVisible();
  });
});
