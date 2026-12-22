import { expect, test } from "@playwright/test";

test.describe("Data & Visualization", () => {
  test("DataGrid expand-all detail rows and virtualized sticky header stay stable", async ({
    page,
  }) => {
    await page.goto("/data/data-grid");
    await expect(page.getByRole("heading", { level: 1, name: "DataGrid" })).toBeVisible();

    // Grouping & Expand tab
    await page.getByRole("tab", { name: "Grouping & Expand" }).click();
    const expandDetails = page.getByRole("switch", { name: "Expand all detail rows" });
    await expandDetails.click();
    await expect(page.getByText(/Mumbai primary ingress/i)).toBeVisible();

    // Virtualization (1,000 rows) tab
    await page.getByRole("tab", { name: "Virtualization (1,000 rows)" }).click();
    const headerCell = page.getByRole("columnheader", { name: /Name/i }).first();
    await expect(headerCell).toBeVisible();

    const scrollContainer = headerCell.locator("xpath=ancestor::div[contains(@style, 'overflow') or @tabindex][1]");
    const containerExists = (await scrollContainer.count()) > 0;
    if (containerExists) {
      await scrollContainer.evaluate((el) => {
        el.scrollTop = 600;
      });
    }

    const headerBox = await headerCell.boundingBox();
    expect(headerBox).not.toBeNull();
    expect(headerBox!.y).toBeGreaterThanOrEqual(0);
  });

  test("Spreadsheet supports editing across sheets and full-sheet Undo", async ({ page }) => {
    await page.goto("/data/spreadsheet");
    await expect(page.getByRole("heading", { level: 1, name: "Spreadsheet" })).toBeVisible();

    const cellB2 = page.getByLabel("Cell B2").first();
    await expect(cellB2).toBeVisible();
    await cellB2.click();

    const formulaInput = page.getByLabel("Formula for B2").first();
    await formulaInput.fill("9");
    await formulaInput.press("Enter");
    await expect(cellB2).toHaveValue("9");

    // Switch sheets and return
    const tablist = page.getByRole("tablist", { name: "Worksheet tabs" }).first();
    await tablist.getByRole("tab", { name: "SLA Targets" }).click();
    await expect(page.getByLabel("Cell A2").first()).toHaveValue("us-east");

    await tablist.getByRole("tab", { name: "Q4 Budget" }).click();
    await expect(cellB2).toHaveValue("9");

    // Undo restores original value
    await page.getByRole("button", { name: "Undo" }).first().click();
    await expect(cellB2).toHaveValue("4");
  });

  test("Chart and QRCode render responsive SVGs within narrow viewports", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto("/visualization/chart");
    await expect(page.getByRole("heading", { level: 1, name: "Chart" })).toBeVisible();

    const chartSvg = page.locator("main svg[role='img']").first();
    await expect(chartSvg).toBeVisible();
    const chartBox = await chartSvg.boundingBox();
    expect(chartBox).not.toBeNull();
    expect(chartBox!.width).toBeGreaterThan(100);
    expect(chartBox!.width).toBeLessThanOrEqual(390);

    await page.goto("/visualization/qrcode");
    await expect(page.getByRole("heading", { level: 1, name: "QRCode" })).toBeVisible();

    const qrSvg = page.locator("main svg[role='img']").first();
    await expect(qrSvg).toBeVisible();
    const qrBox = await qrSvg.boundingBox();
    expect(qrBox).not.toBeNull();
    expect(qrBox!.width).toBeGreaterThan(80);
    expect(qrBox!.width).toBeLessThanOrEqual(390);

    // Update payload and verify QR SVG re-renders cleanly within narrow viewport
    const payloadInput = page.getByLabel("QR payload");
    await payloadInput.fill("DEVS-UI-E2E-PAYLOAD");
    await expect(qrSvg).toBeVisible();
    await expect(qrSvg).toHaveAttribute("aria-label", /DEVS-UI-E2E-PAYLOAD/);
  });
});
