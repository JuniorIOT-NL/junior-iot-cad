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
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: "nl-NL" });
const errors = [];
page.on("pageerror", error => errors.push(String(error)));
try {
  await page.goto("http://127.0.0.1:8080/?mode=simple", { waitUntil: "domcontentloaded" });
  await page.locator(".dashboard-brand-name").waitFor({ state: "visible", timeout: 90000 });
  assert.match(await page.locator(".dashboard-brand-name").innerText(), /Junior IOT CAD/);
  const source = page.locator('a[href="' + process.env.JUNIOR_EXPECTED_SOURCE + '"]').first();
  await source.waitFor({ state: "visible", timeout: 90000 });
  assert.equal(await source.getAttribute("href"), process.env.JUNIOR_EXPECTED_SOURCE);
  await page.screenshot({ path: "junior-browser-evidence/start.png" });
  await page.locator("button.dashboard-action-tile.create").click();
  await page.locator(".editor-body canvas").first().waitFor({ state: "visible", timeout: 90000 });
  await page.screenshot({ path: "junior-browser-evidence/editor.png" });
  assert.deepEqual(errors, [], "Unhandled browser errors");
  console.log("OK: live dashboard, source link in simple mode, new design, visible WebGL work area.");
} finally {
  await page.screenshot({ path: "junior-browser-evidence/last.png" }).catch(() => undefined);
  await browser.close();
}
