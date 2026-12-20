import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BRAND_LOGO_DEFAULT,
  BRAND_LOGO_FAVICON_BOOT_SCRIPT,
  BRAND_LOGO_XMAS,
  getBrandLogoSrc,
  isDecember,
} from "@/lib/brandLogo";

describe("brandLogo", () => {
  it("keeps the original Junior IOT logo in every season", () => {
    expect(isDecember(new Date(2026, 11, 1))).toBe(true);
    for (const month of [0, 5, 10, 11]) {
      expect(getBrandLogoSrc(new Date(2026, month, 20))).toBe(BRAND_LOGO_DEFAULT);
    }
    expect(BRAND_LOGO_XMAS).toBe(BRAND_LOGO_DEFAULT);
    expect(BRAND_LOGO_FAVICON_BOOT_SCRIPT).toBe("");
  });

  it("ships the original Junior IOT PNG", () => {
    const filePath = path.resolve(process.cwd(), "apps/web/public", BRAND_LOGO_DEFAULT.replace(/^\//, ""));
    expect(fs.existsSync(filePath)).toBe(true);
    const png = fs.readFileSync(filePath);
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(png.readUInt32BE(16)).toBe(760);
    expect(png.readUInt32BE(20)).toBe(760);
  });

  it("ships the downloadable brand kit assets and logos.html page", () => {
    const publicDir = path.resolve(process.cwd(), "apps/web/public");
    const requiredFiles = [
      "logos.html",
      "assets/layerling/layerling-logo.svg",
      "assets/layerling/layerling-logo-512.png",
      "assets/layerling/layerling-logo-1024.png",
      "assets/layerling/layerling-wordmark-light.svg",
      "assets/layerling/layerling-wordmark-light.png",
      "assets/layerling/layerling-wordmark-dark.svg",
      "assets/layerling/layerling-wordmark-dark.png",
      "assets/layerling/layerling-icon.svg",
      "assets/layerling/layerling-icon-512.png",
      "assets/layerling/layerling-brand-kit.zip",
    ];
    for (const rel of requiredFiles) {
      const full = path.join(publicDir, rel);
      expect(fs.existsSync(full), `${rel} should exist`).toBe(true);
      expect(fs.statSync(full).size, `${rel} should be non-empty`).toBeGreaterThan(0);
    }
  });
});
