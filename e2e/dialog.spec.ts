import { expect, test } from "@playwright/test";

test.describe("Dialog & Side Dialog", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/layout/dialog");
    await expect(page.getByRole("heading", { level: 1, name: "Dialog" })).toBeVisible();
  });

  test("persists dragged position and resized dimensions in localStorage with viewport clamping", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Reset Saved Bounds" }).click();
    await page.getByRole("button", { name: "Open Persisted Dialog" }).click();

    const dialog = page.getByRole("dialog", { name: "Persisted Position & Size" });
    await expect(dialog).toBeVisible();

    const initialBox = await dialog.boundingBox();
    expect(initialBox).not.toBeNull();

    // Drag dialog by its title bar
    const title = dialog.getByText("Persisted Position & Size");
    const titleBox = await title.boundingBox();
    expect(titleBox).not.toBeNull();
    await page.mouse.move(titleBox!.x + titleBox!.width / 2, titleBox!.y + titleBox!.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      titleBox!.x + titleBox!.width / 2 + 60,
      titleBox!.y + titleBox!.height / 2 + 40,
      { steps: 5 },
    );
    await page.mouse.up();

    // Resize dialog via corner handle
    const resizeHandle = dialog.getByLabel("Resize dialog");
    const handleBox = await resizeHandle.boundingBox();
    expect(handleBox).not.toBeNull();
    await page.mouse.move(handleBox!.x + handleBox!.width / 2, handleBox!.y + handleBox!.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      handleBox!.x + handleBox!.width / 2 + 80,
      handleBox!.y + handleBox!.height / 2 + 50,
      { steps: 5 },
    );
    await page.mouse.up();

    const movedBox = await dialog.boundingBox();
    expect(movedBox).not.toBeNull();
    expect(movedBox!.x).toBeGreaterThan(initialBox!.x + 20);
    expect(movedBox!.y).toBeGreaterThan(initialBox!.y + 15);
    expect(movedBox!.width).toBeGreaterThan(initialBox!.width + 30);
    expect(movedBox!.height).toBeGreaterThan(initialBox!.height + 20);

    // Close and reopen to confirm persistence
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Open Persisted Dialog" }).click();
    await expect(dialog).toBeVisible();

    const restoredBox = await dialog.boundingBox();
    expect(restoredBox).not.toBeNull();
    expect(Math.abs(restoredBox!.width - movedBox!.width)).toBeLessThanOrEqual(4);
    expect(Math.abs(restoredBox!.height - movedBox!.height)).toBeLessThanOrEqual(4);

    // Verify viewport clamping
    const viewport = page.viewportSize()!;
    expect(restoredBox!.x).toBeGreaterThanOrEqual(0);
    expect(restoredBox!.y).toBeGreaterThanOrEqual(0);
    expect(restoredBox!.x + restoredBox!.width).toBeLessThanOrEqual(viewport.width + 1);
    expect(restoredBox!.y + restoredBox!.height).toBeLessThanOrEqual(viewport.height + 1);
  });

  test("enforces canClose guard until unlocked", async ({ page }) => {
    await page.getByRole("button", { name: "Close Guard (canClose)" }).click();

    const dialog = page.getByRole("dialog", { name: "Unsaved Changes" });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();

    await dialog.getByLabel("Allow closing this dialog").check();
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toBeHidden();
  });

  test("restores focus cleanly when dismissing stacked dialogs with Escape", async ({ page }) => {
    await page.getByRole("button", { name: "Dynamic Update & Stacked" }).click();

    const parentDialog = page.getByRole("dialog", { name: "Dynamic Dialog (460px)" });
    await expect(parentDialog).toBeVisible();

    const stackedTrigger = parentDialog.getByRole("button", { name: "Open Stacked Confirm" });
    await stackedTrigger.click();

    const nestedDialog = page.getByRole("alertdialog", { name: "Nested Confirm" });
    await expect(nestedDialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(nestedDialog).toBeHidden();
    await expect(parentDialog).toBeVisible();
    await expect
      .poll(() => parentDialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true);

    await page.keyboard.press("Escape");
    await expect(parentDialog).toBeHidden();
  });

  test("resizes Side Dialog via resize bar and switches sides dynamically", async ({ page }) => {
    await page.getByRole("button", { name: "Open Side Dialog" }).click();

    const rightDialog = page.getByRole("dialog", { name: "Side Dialog (right)" });
    await expect(rightDialog).toBeVisible();

    const beforeBox = await rightDialog.boundingBox();
    expect(beforeBox).not.toBeNull();

    const resizeBar = rightDialog.getByLabel("Resize drawer");
    const barBox = await resizeBar.boundingBox();
    expect(barBox).not.toBeNull();

    // Drag right-side drawer bar leftward to widen it
    await page.mouse.move(barBox!.x + barBox!.width / 2, barBox!.y + barBox!.height / 2);
    await page.mouse.down();
    await page.mouse.move(barBox!.x + barBox!.width / 2 - 100, barBox!.y + barBox!.height / 2, {
      steps: 5,
    });
    await page.mouse.up();

    const afterBox = await rightDialog.boundingBox();
    expect(afterBox).not.toBeNull();
    expect(afterBox!.width).toBeGreaterThan(beforeBox!.width + 40);

    await rightDialog.getByRole("button", { name: "Cycle Side (updateSide)" }).click();
    const leftDialog = page.getByRole("dialog", { name: "Side Dialog (left)" });
    await expect(leftDialog).toBeVisible();

    await leftDialog.getByRole("button", { name: "Apply Changes" }).click();
    await expect(leftDialog).toBeHidden();
  });
});
