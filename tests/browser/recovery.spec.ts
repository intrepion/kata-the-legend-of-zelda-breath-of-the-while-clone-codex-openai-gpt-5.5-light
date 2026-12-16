import { expect } from "@playwright/test";
import { test } from "../../tools/coverage/browser-fixture";

test("tower interaction and pause settings preserve earned progress", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("wildreach-corrupt-seeded")) {
      localStorage.setItem("wildreach.sliceProgress", "{broken");
      sessionStorage.setItem("wildreach-corrupt-seeded", "1");
    }
  });
  await page.goto("/app.html");
  await expect.poll(() => page.evaluate(() => window.__wildreachTest?.progress().towerActivated)).toBe(false);
  await page.evaluate(() => window.__wildreachTest?.movePlayer(34, 0, -48));
  await page.keyboard.down("e");
  await expect.poll(() => page.evaluate(() => window.__wildreachTest?.player().position.z)).toBeLessThan(-45);
  expect(await page.evaluate(() => window.__wildreachTest?.progress().plateauComplete)).toBe(false);
  await page.keyboard.up("e");
  await page.evaluate(() => window.__wildreachTest?.movePlayer(0, 0, -18));
  await page.keyboard.down("e");
  await expect.poll(() => page.evaluate(() => window.__wildreachTest?.progress().towerActivated)).toBe(true);
  await page.keyboard.up("e");

  await page.keyboard.down("Escape");
  await expect(page.locator("#pause-menu")).toBeVisible();
  await page.keyboard.up("Escape");
  await page.locator("[data-action='audio']").click();
  await expect(page.locator("#captions")).toContainText("Audio muted.");
  await page.locator("[data-action='audio']").click();
  await expect(page.locator("#captions")).toContainText("Audio enabled.");
  await page.locator("#reduced-motion").check();
  await page.locator("#reduced-motion").uncheck();
  await expect(page.locator("body")).not.toHaveClass(/reduced-motion/);
  await page.locator("[data-action='restart']").click();
  await expect(page.locator("#pause-menu")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__wildreachTest?.player().position.x)).toBeCloseTo(-8);
  expect(await page.evaluate(() => window.__wildreachTest?.progress().towerActivated)).toBe(true);
  await page.reload();
  await expect.poll(() => page.evaluate(() => window.__wildreachTest?.progress().gliderUnlocked)).toBe(true);
});

test("resize updates the gameplay viewport and a missing canvas reports a startup error", async ({ page }) => {
  await page.goto("/app.html");
  const canvas = page.locator("#game-canvas");
  const width = await canvas.evaluate((node: HTMLCanvasElement) => node.width);
  await page.setViewportSize({ width: 830, height: 540 });
  await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.width)).not.toBe(width);
  await page.addInitScript(() => {
    const query = document.querySelector.bind(document);
    document.querySelector = ((selector: string) => selector === "#game-canvas" ? null : query(selector)) as typeof document.querySelector;
  });
  const error = page.waitForEvent("pageerror");
  await page.reload();
  expect((await error).message).toContain("Missing #game-canvas");
});
