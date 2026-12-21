import { expect, test } from "@playwright/test";

test.describe("Feedback (Toasts, Tooltip, Popup)", () => {
  test("toast close button meets >= 24x24px hit area and dismisses toast", async ({
    page,
  }) => {
    await page.goto("/feedback/toasts");
    await expect(page.getByRole("heading", { level: 1, name: "Toasts" })).toBeVisible();

    await page.getByRole("button", { name: "Persistent Outlined Toast" }).click();
    await expect(page.getByText("Persistent notice")).toBeVisible();

    const closeBtn = page.getByRole("button", { name: "Close alert" }).first();
    await expect(closeBtn).toBeVisible();

    const box = await closeBtn.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(24);
    expect(box!.height).toBeGreaterThanOrEqual(24);

    await closeBtn.click();
    await expect(page.getByText("Persistent notice")).toBeHidden();
  });

  test("tooltip opens on hover and respects controlled visibility", async ({ page }) => {
    await page.goto("/feedback/tooltip");
    await expect(page.getByRole("heading", { level: 1, name: "Tooltip" })).toBeVisible();

    const topBtn = page.getByRole("button", { name: "Top", exact: true });
    await topBtn.hover();
    await expect(page.getByRole("tooltip", { name: "Tooltip on top" })).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(page.getByRole("tooltip", { name: "Tooltip on top" })).toBeHidden();

    await page.getByRole("button", { name: "Show Controlled" }).click();
    await expect(page.getByRole("tooltip", { name: "Controlled visibility" })).toBeVisible();

    await page.getByRole("button", { name: "Hide Controlled" }).click();
    await expect(page.getByRole("tooltip", { name: "Controlled visibility" })).toBeHidden();
  });

  test("popup anchors within viewport bounds and supports interactive selection", async ({
    page,
  }) => {
    await page.goto("/feedback/popup");
    await expect(page.getByRole("heading", { level: 1, name: "Popup" })).toBeVisible();

    const anchorBtn = page.getByRole("button", { name: "Bottom Left" });
    const triggerBox = await anchorBtn.boundingBox();
    expect(triggerBox).not.toBeNull();

    await anchorBtn.click();
    const popupText = page.getByText(/Anchored bottom-left via portal/i);
    await expect(popupText).toBeVisible();

    const popupBox = await popupText.boundingBox();
    expect(popupBox).not.toBeNull();
    const viewport = page.viewportSize()!;
    expect(popupBox!.y).toBeGreaterThanOrEqual(triggerBox!.y);
    expect(popupBox!.x + popupBox!.width).toBeLessThanOrEqual(viewport.width + 1);

    await page.keyboard.press("Escape");
    await expect(popupText).toBeHidden();

    // Interactive selection popup
    await page.getByRole("button", { name: "Select edge node" }).click();
    await page.getByLabel("Search edge nodes").fill("edge-beta");
    await page.getByRole("button", { name: "Select", exact: true }).first().click();

    await expect(page.getByRole("button", { name: "Selected node: edge-beta" })).toBeVisible();
  });
});
