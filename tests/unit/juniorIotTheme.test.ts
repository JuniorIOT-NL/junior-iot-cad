import { describe, expect, it } from "vitest";
import fs from "node:fs";
// @ts-expect-error The Node generator is JavaScript and has no type declaration.
import { juniorIotThemeCss, juniorIotColour } from "../../scripts/generate-graphite-theme.mjs";

describe("Junior IOT CAD V0.2 palette", () => {
  it("uses the brand yellow and blue for warm accents and preserves geometry/status colours", () => {
    expect(juniorIotColour(221, 121, 6, "background")).toEqual([254, 196, 29]);
    expect(juniorIotColour(221, 121, 6, "border-color")).toEqual([68, 177, 198]);
    expect(juniorIotColour(47, 191, 113, "background")).toBeNull();
    expect(juniorIotColour(255, 0, 0, "color")).toBeNull();
    expect(juniorIotColour(255, 255, 255, "background")).toBeNull();
  });
  it("produces scoped rules with readable black ink on yellow and leaves filament palette unchanged", () => {
    const css = juniorIotThemeCss(':root { --filament-cobalt: #cf7211; } .button { background: #dd7906; color: #fff; }');
    expect(css).toContain("html[data-junior-iot] .button{background:#fec41d;color:#000000}");
    expect(css).not.toContain("--filament-cobalt");
  });
  it("bundles the locally loaded original Montserrat variable font and OFL license", () => {
    const path = "apps/web/public/assets/junior-iot/";
    expect(fs.statSync(path + "Montserrat-Variable.ttf").size).toBeGreaterThan(100000);
    expect(fs.readFileSync(path + "OFL-Montserrat.txt", "utf8")).toContain("SIL OPEN FONT LICENSE");
  });
});
