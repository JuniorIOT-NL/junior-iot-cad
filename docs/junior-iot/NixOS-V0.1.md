# Junior IOT CAD V0.1 – centraal NixOS-pakket

21 december 2026. De package is gebaseerd op de door Junior IOT gemelde geslaagde bronbouw op **LENOVO-021** (NixOS 26.11, KDE Plasma), met de exact opgegeven bron- en npm-hashes. De CAD-bron blijft ongewijzigd op commit `44832d029e746b0aad0d61fe7060d53bcbb2fa8d`. De nieuwe tak heet `junior-iot-v0.1-nix`. Dit pakket is nog een pilot, geen algemene productie-release.

## Flake-outputs

- `packages.x86_64-linux.default` (alias `packages.x86_64-linux.junior-iot-cad`)
- `nixosModules.default` (alias `nixosModules.junior-iot-cad`)

De package bevat de originele static export, WASM, service worker, logo en licentie-informatie aan de root van de Nix-storeoutput. Nginx en de browser zijn niet nodig tijdens de packagebouw.

## 1. Los bouwen en controleren

```bash
nix --extra-experimental-features 'nix-command flakes' build github:JuniorIOT-NL/junior-iot-cad/junior-iot-v0.1-nix#junior-iot-cad
ls -lh result/index.html
```

Internet en voldoende schijfruimte zijn nodig voor de eerste bouw. De buildinstellingen en broncommit zijn vastgelegd; de uitvoer bevat statische bestanden, geen runtime Node-server.

## 2. Toevoegen aan de bestaande NixOS-flake van Junior IOT

Voeg de volgende input toe aan de **bestaande** flake (niet de hele flake vervangen):

```nix
inputs.junior-iot-cad.url = "github:JuniorIOT-NL/junior-iot-cad/junior-iot-v0.1-nix";
```

Neem de input `junior-iot-cad` op in het argument van `outputs` (of gebruik `inputs.junior-iot-cad` als de flake reeds `inputs@{ ... }` gebruikt). Voeg in de bestaande modulelijst van LENOVO-021 toe:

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

**Voordat je overschakelt:** verwijder/deactiveer uitsluitend de oude, handmatige Junior IOT CAD-vhost en snelkoppeling die al poort 8090 gebruiken. Laat ander nginx-beheer staan. Maak .lyl-back-ups van bestaande ontwerpen; de browseropslag blijft alleen behouden bij dezelfde URL én hetzelfde browserprofiel. Gebruik `http://localhost:8090/` (niet een andere hostnaam). Chrome moet al geïnstalleerd zijn; als de gekozen browser niet wordt gevonden, opent de standaardbrowser via xdg-open. De module installeert niet automatisch onvrije software.

Bouw en controleer eerst (pas de configuratiemap/hostnaam aan je eigen flake aan):
```bash
sudo nixos-rebuild build --flake .#LENOVO-021
sudo nixos-rebuild test --flake .#LENOVO-021
```

Test het KDE-menu-item **Junior IOT CAD V0.1** of voer `junior-iot-cad` uit. Als alles werkt:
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

De gebruikersbronbouw en lokale nginx-opstelling zijn gemeld als geslaagd; de nieuwe centrale module wordt apart getest. Volledige afhankelijkheidslicentiecontrole en praktijktests blijven open.
