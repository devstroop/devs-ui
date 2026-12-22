import { expect, test } from "@playwright/test";

test.describe("Navigation & Forms", () => {
  test("Tabs handles overflow More menu activation and async canChange blocking", async ({
    page,
  }) => {
    await page.goto("/navigation/tabs");
    await expect(page.getByRole("heading", { level: 1, name: "Tabs" })).toBeVisible();

    // Overflow More menu (default mode is collapse)
    const moreBtn = page.getByRole("button", { name: /more/i }).first();
    await expect(moreBtn).toBeVisible();
    await moreBtn.click();

    const menuItem = page.getByRole("menuitem", { name: "Tab 8" });
    await expect(menuItem).toBeVisible();
    await menuItem.click();
    await expect(page.getByText("Content for Tab 8.")).toBeVisible();

    // Guarded canChange tabs (starts blocked)
    const draftTab = page.getByRole("tab", { name: "Draft" });
    const previewTab = page.getByRole("tab", { name: "Preview" });
    await expect(draftTab).toHaveAttribute("aria-selected", "true");

    await previewTab.click();
    await expect(draftTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Unsaved draft content.")).toBeVisible();

    await page.getByRole("button", { name: "Switching Blocked" }).click();
    await expect(page.getByRole("button", { name: "Switching Allowed" })).toBeVisible();

    await previewTab.click();
    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Preview content.")).toBeVisible();
  });

  test("HtmlEditor preserves selection across toolbar formatting actions", async ({ page }) => {
    await page.goto("/forms/html-editor");
    await expect(page.getByRole("heading", { level: 1, name: "HtmlEditor" })).toBeVisible();

    const editor = page.getByLabel("Rich text editor").first();
    await expect(editor).toBeVisible();
    await editor.click();

    // Select all text inside the contenteditable surface
    await editor.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    });

    const toolbar = page.getByRole("toolbar", { name: "Formatting" }).first();
    await toolbar.getByRole("button", { name: /italic/i }).click();

    await expect(page.getByText("onExecute -> italic")).toBeVisible();
    await expect(editor).toContainText("Release");
  });

  test("DropDownDataGrid multi-select opens sized panel and supports deselection", async ({
    page,
  }) => {
    await page.goto("/forms/drop-down-data-grid");
    await expect(
      page.getByRole("heading", { level: 1, name: "DropDownDataGrid" }),
    ).toBeVisible();

    const multiSection = page
      .locator("section")
      .filter({ hasText: "Multiple Selection with Inline Chips & Select All" });
    await expect(multiSection.getByText("pop-1, pop-2")).toBeVisible();

    const trigger = multiSection.getByRole("combobox").first();
    await trigger.click();

    const grid = page.getByRole("grid").last();
    await expect(grid).toBeVisible();
    const gridBox = await grid.boundingBox();
    expect(gridBox).not.toBeNull();
    expect(gridBox!.width).toBeGreaterThan(200);
    expect(gridBox!.height).toBeGreaterThan(80);

    // Deselect edge-alpha row
    const alphaRow = grid.getByRole("row", { name: /edge-alpha/i });
    await alphaRow.click();

    await expect(multiSection.getByText("Selected keys: pop-2")).toBeVisible();
  });
});
