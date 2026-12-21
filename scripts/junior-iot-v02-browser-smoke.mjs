import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.JUNIOR_PLAYWRIGHT_PATH).href);
const browser = await chromium.launch({
  headless: true,
  ...(process.env.JUNIOR_BROWSER_EXECUTABLE ? { executablePath: process.env.JUNIOR_BROWSER_EXECUTABLE } : {}),
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
await mkdir("junior-browser-evidence", { recursive: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, screen: { width: 1600, height: 900 }, locale: "nl-NL" });
const errors = [];
page.on("pageerror", error => errors.push(String(error)));
const sourceUrl = process.env.JUNIOR_EXPECTED_SOURCE;
try {
  await page.goto("http://127.0.0.1:8080/", { waitUntil: "domcontentloaded" });
  await page.locator(".dashboard-brand-name").waitFor({ state: "visible", timeout: 90000 });
  assert.match(await page.locator(".dashboard-brand-name").innerText(), /Junior IOT CAD/);
  const mode = page.locator(".junior-mode-select").first();
  await mode.waitFor({state:"visible", timeout:90000});
  await page.waitForFunction(() => document.documentElement.dataset.simpleMode === "on");
  assert.equal(await mode.inputValue(), "basic");
  await page.evaluate(() => document.fonts.ready);
  const font = await page.evaluate(() => Array.from(document.fonts).some(f => f.family.includes("Montserrat") && f.status==="loaded"));
  assert.equal(font, true, "Montserrat font must load locally");
  const create = page.locator("button.dashboard-action-tile.create");
  const colour = await create.evaluate(el => getComputedStyle(el).backgroundColor);
  assert.equal(colour, "rgb(254, 196, 29)", "Junior IOT yellow primary tile");
  await page.locator('a[href="' + sourceUrl + '"]').first().waitFor({ state: "visible", timeout: 90000 });
  assert.equal(await page.locator(".announcement-card").count(), 0);
  await page.screenshot({path:"junior-browser-evidence/start-1366.png"});
  await create.click();
  const canvas = page.locator(".editor-body canvas").first();
  await canvas.waitFor({state:"visible", timeout:90000});
  await page.locator(".toolbar-brand-name").waitFor({ state:"visible" });
  assert.equal(await page.locator(".toolbar-brand-name").innerText(), "Junior IOT CAD");
  await page.screenshot({path:"junior-browser-evidence/editor-basic-1366.png"});
  // Exercise the real focus-mode toolbar, including the controls that are otherwise hidden at full screen.
  await page.locator('.toolbar-focus-mode:visible').click();
  await page.locator('.focus-mode-bar .junior-focus-brand').waitFor({state:"visible"});
  await page.locator('.focus-mode-bar .junior-mode-select').waitFor({state:"visible"});
  await page.locator('.focus-mode-bar a[href="' + sourceUrl + '"]').waitFor({state:"visible"});
  await page.screenshot({path:"junior-browser-evidence/editor-focus-1366.png"});
  await page.locator(".focus-mode-leave").click();
  await page.locator(".toolbar-brand-name").waitFor({state:"visible"});
  const shapeTrigger = page.locator(".shape-menu-trigger:visible").first();
  await shapeTrigger.click();
  const box = page.locator('button.shape-menu-item[data-favorite-id="shape-box"]').first();
  await box.waitFor({state:"visible",timeout:30000});
  await box.click();
  const undo = page.locator('[data-layerling-tool="undo"]:visible').first();
  // click-to-place can require a workplane click, depending on saved workspace settings.
  if ((await undo.getAttribute("aria-disabled")) === "true") {
    const b = await canvas.boundingBox();
    if (b) await canvas.click({position:{x:Math.floor(b.width/2),y:Math.floor(b.height/2)}});
  }
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-layerling-tool="undo"]');
    return el && el.getAttribute("aria-disabled") !== "true";
  }, undefined, {timeout:30000});
  await page.screenshot({path:"junior-browser-evidence/editor-block-1366.png"});
  const editorMode = page.locator(".secondary-toolbar .junior-mode-select").first();
  await editorMode.selectOption("free");
  await page.waitForFunction(() => document.documentElement.dataset.simpleMode !== "on");
  await page.locator('a[href="' + sourceUrl + '"]').filter({visible:true}).first().waitFor({state:"visible"});
  await page.screenshot({path:"junior-browser-evidence/editor-free-1366.png"});
  await editorMode.selectOption("basic");
  await page.waitForFunction(() => document.documentElement.dataset.simpleMode === "on");
  assert.deepEqual(errors, [], "Unhandled browser errors");
  console.log("OK: V0.2 Montserrat, yellow primary, Dutch classroom basic mode, exact source link, original editor, box placement, free mode and basic mode switch.");
} finally {
  await page.screenshot({path:"junior-browser-evidence/last.png"}).catch(()=>undefined);
  await browser.close();
}
