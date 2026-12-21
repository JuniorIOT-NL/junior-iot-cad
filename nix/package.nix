# The exact source and npm hashes were built successfully on LENOVO-021.
{ lib, buildNpmPackage, fetchFromGitHub, nodejs_24 }:
buildNpmPackage {
  pname = "junior-iot-cad";
  version = "0.1";
  src = fetchFromGitHub {
    owner = "JuniorIOT-NL";
    repo = "junior-iot-cad";
    rev = "44832d029e746b0aad0d61fe7060d53bcbb2fa8d";
    hash = "sha256-R0mC6D3OVMba3YCIFl8kh++VArJGxcFfN3ENo8aUDag=";
  };
  nodejs = nodejs_24;
  npmDepsHash = "sha256-mgauZkiwbdUte/Oi0uVoudXSqrLf4GvgDNY5iwNh8rc=";
  # Limit the Node.js V8 heap during the export on constrained build machines.
  NODE_OPTIONS = "--max-old-space-size=3072";
  NEXT_TELEMETRY_DISABLED = "1";
  NEXT_PUBLIC_SOURCE_CODE_URL = "https://github.com/JuniorIOT-NL/junior-iot-cad";
  NEXT_PUBLIC_JUNIOR_SOURCE_URL = "https://github.com/JuniorIOT-NL/junior-iot-cad/tree/44832d029e746b0aad0d61fe7060d53bcbb2fa8d";
  NEXT_PUBLIC_SUPPORT_HINT = "off";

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
    for asset in index.html sw.js manifold.wasm assets/junior-iot/Junior-IOT-vierkant-760x760.png licenties/AGPL-3.0.txt licenties/SOURCE.txt; do
      test -s "$out/$asset"
    done
    runHook postInstall
  '';

  meta = {
    description = "Junior IOT CAD V0.1 educational web CAD, based on Layerling";
    homepage = "https://github.com/JuniorIOT-NL/junior-iot-cad";
    license = lib.licenses.agpl3Only;
    platforms = [ "x86_64-linux" ];
  };
}
