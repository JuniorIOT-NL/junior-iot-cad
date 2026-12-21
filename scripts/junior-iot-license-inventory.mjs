// Collect package license notices without claiming that the legal audit is complete.
import fs from "node:fs";
import path from "node:path";
const out = "apps/web/.next-export/licenties";
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync("LICENSE", path.join(out, "AGPL-3.0.txt"));
fs.copyFileSync("apps/web/public/assets/junior-iot/OFL-Montserrat.txt", path.join(out, "OFL-Montserrat.txt"));
const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
const notices = [];
for (const [location, detail] of Object.entries(lock.packages || {})) {
  if (!location) continue;
  const entry = { location, version: detail.version, license: detail.license ?? null, notices: [] };
  if (fs.existsSync(location)) {
    const directory = path.join(out, "npm", location);
    const files = fs.readdirSync(location, { withFileTypes: true })
      .filter(f => f.isFile() && /^(licen[cs]e|copying|notice|copyright|source)([._-]|$)/i.test(f.name));
    for (const file of files) {
      fs.mkdirSync(directory, { recursive: true });
      fs.copyFileSync(path.join(location, file.name), path.join(directory, file.name));
      entry.notices.push(file.name);
    }
  } else entry.notInstalled = true;
  notices.push(entry);
}
fs.writeFileSync(path.join(out, "npm-inventory.json"), JSON.stringify(notices, null, 2)+"\n");
fs.writeFileSync(path.join(out, "SOURCE.txt"), "Junior IOT CAD V0.2\n" + (process.env.NEXT_PUBLIC_JUNIOR_SOURCE_URL || "https://github.com/JuniorIOT-NL/junior-iot-cad") + "\nAGPL-3.0-only; original Layerling / SketchForge-3D contributors.\n");
console.log("License inventory:", notices.length, "entries;", notices.filter(n => !n.notInstalled && n.notices.length === 0).length, "installed entries without collected notice files (manual review required).");
