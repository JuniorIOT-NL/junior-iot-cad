# CAD source is a pinned, non-flake input; flake.lock records its verified NAR hash.
{ lib, buildNpmPackage, nodejs_24, cadSource }:
buildNpmPackage {
  pname = "junior-iot-cad";
  version = "0.2";
  src = cadSource.outPath;
  nodejs = nodejs_24;
  npmDepsHash = "sha256-mgauZkiwbdUte/Oi0uVoudXSqrLf4GvgDNY5iwNh8rc=";
  # Limit the Node.js V8 heap during the export on constrained build machines.
  NODE_OPTIONS = "--max-old-space-size=3072";
  NEXT_TELEMETRY_DISABLED = "1";
  NEXT_PUBLIC_SOURCE_CODE_URL = "https://github.com/JuniorIOT-NL/junior-iot-cad";
  NEXT_PUBLIC_JUNIOR_SOURCE_URL = "https://github.com/JuniorIOT-NL/junior-iot-cad/tree/0c8428f7e4e3bfd94e474d63cdb2deaeff4060cc";
  NEXT_PUBLIC_SUPPORT_HINT = "off";
  NEXT_PUBLIC_ANNOUNCEMENTS = "off";

  buildPhase = ''
    runHook preBuild
    npm run export
    node scripts/junior-iot-license-inventory.mjs
    runHook postBuild
  '';

  # Keep the web export at the package root, matching the successful pilot.
  installPhase = ''
    runHook preInstall
    cp -r apps/web/.next-export "$out"
    for asset in index.html sw.js manifold.wasm assets/junior-iot/Junior-IOT-vierkant-760x760.png assets/junior-iot/Montserrat-Variable.ttf assets/theme/junior-iot-palette.css licenties/AGPL-3.0.txt licenties/OFL-Montserrat.txt licenties/SOURCE.txt; do
      test -s "$out/$asset"
    done
    runHook postInstall
  '';

  meta = {
    description = "Junior IOT CAD V0.2 educational web CAD, based on Layerling";
    homepage = "https://github.com/JuniorIOT-NL/junior-iot-cad";
    license = lib.licenses.agpl3Only;
    platforms = [ "x86_64-linux" ];
  };
}
