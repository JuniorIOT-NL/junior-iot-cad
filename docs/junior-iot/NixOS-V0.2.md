# Junior IOT CAD V0.2 – centraal NixOS-pakket

21 december 2026. Aparte NixOS-package voor de gevalideerde Junior IOT CAD V0.2 broncode op commit `0c8428f7e4e3bfd94e474d63cdb2deaeff4060cc`. De geteste V0.1-installatie blijft ongewijzigd. De nieuwe tak `junior-iot-v0.2-nix` is voor de pilot op LENOVO-021 (NixOS 26.11, KDE Plasma).

De Node.js heap is begrensd tot 3072 MiB via `NODE_OPTIONS = "--max-old-space-size=3072";` (dit is niet het totale proces- of systeemgeheugen). Node.js 24 en dezelfde npmDepsHash als V0.1 zijn behouden: de package-lock is byte-identiek. De flake gebruikt de exacte V0.2 bron als non-flake input en legt de inhoudshash vast in `flake.lock`; Nixpkgs is vastgezet op de revisie uit de geslaagde V0.1 CI-bouw. Dit maakt het later mogelijk de store-output via een centrale, vertrouwde Nix binary cache te leveren. Die cache is nog niet ingericht.

## Flake-outputs

- `packages.x86_64-linux.default` (alias `packages.x86_64-linux.junior-iot-cad`)
- `nixosModules.default` (alias `nixosModules.junior-iot-cad`)

De package bevat de originele static export, WASM, service worker, logo en licentie-informatie aan de root van de Nix-storeoutput. Nginx en de browser zijn niet nodig tijdens de packagebouw.

## 1. Los bouwen en controleren

```bash
nix --extra-experimental-features 'nix-command flakes' build github:JuniorIOT-NL/junior-iot-cad/junior-iot-v0.2-nix#junior-iot-cad
ls -lh result/index.html
```

Internet en voldoende schijfruimte zijn nodig voor de eerste bouw. De buildinstellingen en broncommit zijn vastgelegd; de uitvoer bevat statische bestanden, geen runtime Node-server.

## 2. Toevoegen aan de bestaande NixOS-flake van Junior IOT

Voeg de volgende input toe aan de **bestaande** flake (niet de hele flake vervangen):

```nix
inputs.junior-iot-cad.url = "github:JuniorIOT-NL/junior-iot-cad/junior-iot-v0.2-nix";
```

Vervang uitsluitend de bestaande V0.1 CAD-input door deze V0.2 input (indien de module al is toegevoegd). Voer daarna `nix flake update junior-iot-cad` uit in de configuratierepository. Neem de input `junior-iot-cad` op in het argument van `outputs` (of gebruik `inputs.junior-iot-cad` als de flake reeds `inputs@{ ... }` gebruikt). Voeg in de bestaande modulelijst van LENOVO-021 toe:

```nix
junior-iot-cad.nixosModules.default
{
  services.junior-iot-cad = {
    enable = true;
    # Behoud de bestaande URL en browser:
    port = 8090;
    browserCommand = "google-chrome-stable";
  };
}
```

**Voordat je overschakelt:** gebruik slechts één CAD-module. Als V0.1 reeds via de centrale module draait, wijzig dan alleen de input en laat de bestaande `services.junior-iot-cad`-instellingen staan. Als er nog een handmatige vhost en snelkoppeling voor poort 8090 bestaan, verwijder/deactiveer uitsluitend die oude CAD-definities. Laat ander nginx-beheer staan. Maak .lyl-back-ups van bestaande ontwerpen; de browseropslag blijft alleen behouden bij dezelfde URL én hetzelfde browserprofiel. Gebruik `http://localhost:8090/` (niet een andere hostnaam). Chrome moet al geïnstalleerd zijn; als de gekozen browser niet wordt gevonden, opent de standaardbrowser via xdg-open. De module installeert niet automatisch onvrije software.

Bouw en controleer eerst (pas de configuratiemap/hostnaam aan je eigen flake aan):
```bash
sudo nixos-rebuild build --flake .#LENOVO-021
sudo nixos-rebuild test --flake .#LENOVO-021
```

Test het KDE-menu-item **Junior IOT CAD V0.2** of voer `junior-iot-cad` uit. Als alles werkt:
```bash
sudo nixos-rebuild switch --flake .#LENOVO-021
```

De module bindt nginx uitsluitend aan 127.0.0.1:8090; geen externe listener of firewallopening. Het applicatiemenu opent Chrome in appmodus met de bestaande URL. Andere bestaande nginx-vhosts blijven behouden. De module is alleen voor lokaal gebruik, geen publieke hosting.

## 3. Pilotacceptatie

- [ ] Bouw en evalueer de module op LENOVO-021.
- [ ] Start via KDE-menu, controleer naam en 3D-werkgebied.
- [ ] Controleer een bestaand ontwerp in hetzelfde Chrome-profiel; open .lyl-back-up indien nodig.
- [ ] Plaats/blokmaat 40 × 30 × 10 mm, gat, undo, opslaan, STL-export naar PrusaSlicer.
- [ ] Sluit browser, verbreek netwerk, start CAD opnieuw. Test modelbewerking en export zonder internet.
- [ ] Meet opslag en prestaties. Pas na geslaagde pilot naar meer laptops.

De automatische package-, module-, HTTP- en browsertest worden vastgelegd in de GitHub Actions-run `Junior IOT CAD V0.2 – NixOS test`. De praktijkacceptatie op LENOVO-021 en volledige afhankelijkheidslicentiecontrole blijven apart open. Een bestaand V0.1-profiel gebruik je pas na export van belangrijke ontwerpen als .lyl-bestanden. Na een geslaagde pilot kan een centrale bouwserver de output publiceren naar een ondertekende binary cache; de laptops downloaden dan de Nix-storeoutput zonder lokaal npm te bouwen.

## 4. Vastgelegd bouwresultaat (21 december 2026)

[GitHub Actions-run 50898030730](https://github.com/JuniorIOT-NL/junior-iot-cad/actions/runs/50898030730): **geslaagd**. Deze run genereerde het volledige `flake.lock` dat daarna ongewijzigd in Git is vastgelegd. De CAD-bron, module en package-definitie zijn voor de vergrendelde revisie niet meer gewijzigd.

- Nixpkgs: `1fbe61b5b2777efca71359c92e61e1a638760997`.
- CAD-bron NAR-hash: `sha256-qPAJLP+zQ5Pfft7Nwl002/xDBUAcp7Nmo4gfiM3Xuqs=`.
- Package: `junior-iot-cad-0.2`, bouwoutput `/nix/store/jjg6il8s8axx5q9ggdgbwjw2y9xg40k7-junior-iot-cad-0.2` op de CI-runner (niet reeds beschikbaar in een publieke cache).
- Flake-evaluatie, NixOS-module-asserties, originele webexport, assets, licenties, HTTP en WASM MIME-type: geslaagd.
- Echte headless Chromium-browsertest: Montserrat, gele hoofdknop, basismodus, 3D-editor, blok plaatsen, focusmodus met merk en bronlink, vrij ontwerpen, terug naar Basis: geslaagd.
- Praktijktest op LENOVO-021 (KDE, bewaren/terugzetten van eigen ontwerpen, offline, STL via PrusaSlicer) en centrale binary-cache-distributie: nog uitvoeren.
