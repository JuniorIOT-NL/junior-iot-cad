// Junior IOT's supplied, original brand asset. Do not recolour or distort it.
export const BRAND_LOGO_DEFAULT = "/assets/junior-iot/Junior-IOT-vierkant-760x760.png";
// Preserve the original exported API; this fork uses one logo year-round.
export const BRAND_LOGO_XMAS = BRAND_LOGO_DEFAULT;
export function isDecember(now: Date = new Date()): boolean {
  return now.getMonth() === 11;
}
export function getBrandLogoSrc(_now: Date = new Date()): string {
  return BRAND_LOGO_DEFAULT;
}
// The favicon is set in the layout metadata; no seasonal replacement.
export const BRAND_LOGO_FAVICON_BOOT_SCRIPT = "";
