# Junior IOT CAD V0.2 – Binary Cache via GitHub Actions

21 december 2026. De originele NixOS-package van V0.2 blijft ongewijzigd: broncommit `0c8428f7e4e3bfd94e474d63cdb2deaeff4060cc`, package-uitvoer `/nix/store/jjg6il8s8axx5q9ggdgbwjw2y9xg40k7-junior-iot-cad-0.2`, vaste `flake.lock`, Node.js 24 en een Node-heap van 3072 MiB. V0.1 blijft apart beschikbaar. De workflows bouwen niets op de leslaptops.

## 1. Eenmalige configuratie (beheerder)

- Maak op [Cachix](https://app.cachix.org/) een **openbare** cache met een beschikbare naam, bij voorkeur `junior-iot-cad`. Kies managed signing (ondertekening beheerd door Cachix). Gebruik uitsluitend de gratis open-sourceoptie voor deze pilot; sluit geen betaald abonnement af zonder een afzonderlijk Junior IOT-besluit.
- Controleer de naam en eigenaar in de dashboardpagina en kopieer de openbare signing key (het volledige sleutel-ID en de waarde, bijvoorbeeld `naam.cachix.org-1:...`).
- Maak in de instellingen van die cache een token met lees- en schrijfrechten, alleen voor deze cache, met een beperkte geldigheidsduur.
- Open [GitHub Actions secrets and variables](https://github.com/JuniorIOT-NL/junior-iot-cad/settings/secrets/actions). Voeg de **repository secret** `CACHIX_AUTH_TOKEN` toe met de waarde van het token. Deel het token nooit in een chat, commit, document, publieke issue of log.
- Voeg in dezelfde GitHub-instellingen op het tabblad Variables twee repository variables toe: `CACHIX_CACHE_NAME` (de exacte cachenaam) en `CACHIX_PUBLIC_KEY` (de volledige geverifieerde openbare signing key). De openbare key is niet geheim.
- Laat de workflow [Junior IOT CAD V0.2 – NixOS test](https://github.com/JuniorIOT-NL/junior-iot-cad/actions) opnieuw draaien op `junior-iot-v0.2-nix`. De workflow wordt ook automatisch gestart bij een push naar deze tak. Als een handmatige run niet kan worden gestart omdat de workflow niet op de default branch staat: laat de ontwikkelaar een nieuwe commit op de V0.2-Nix-tak maken. Er hoeven geen instellingen op andere branches te worden gewijzigd.

## 2. Automatische controle

GitHub Actions bouwt het exact geteste package, controleert de store-path, assets, licenties, HTTP en echte browsereditor. Pas dan uploadt Cachix CLI **alleen** de CAD-output en de vereiste runtime-closure, niet automatisch de hele Nix-store of npm-bouwcache. Het token is uitsluitend beschikbaar in de publicatiestap. Alleen deze eigen repo en de V0.2-Nix-tak mogen publiceren; een fork of PR krijgt deze publicatiestap niet.

Zonder alle drie de instellingen wordt de cache niet geactiveerd. Wanneer geen enkele instelling aanwezig is, blijft de gewone bouw/test volledig bruikbaar en meldt CI expliciet dat niets gepubliceerd is. Een gedeeltelijk ingerichte cache geeft een foutmelding.

Na publicatie start een frisse runner zonder schrijftoken. Die controleert de publieke NAR-info en digitale handtekening, downloadt het exact verwachte package met lokale bouwjobs op nul en controleert de inhoud. Pas als beide jobs groen zijn, is de pilotcache daadwerkelijk bewezen.

## 3. LENOVO-021: pas aan na de groene cache-download-test

Verifieer eerst zelf de cache-eigenaar en de openbare key in het Cachix-dashboard. Voeg dan uitsluitend aan de bestaande NixOS-configuratie toe, met de echte geverifieerde waarden:

```nix
nix.settings = {
  extra-substituters = [ "https://GEVERIFIEERDE-CACHENAAM.cachix.org" ];
  extra-trusted-public-keys = [ "GEVERIFIEERDE-CACHENAAM.cachix.org:VOLLEDIGE-PUBLIC-KEY" ];
};
```

Behoud `cache.nixos.org` en bestaande caches en keys; de `extra-` instellingen zijn aanvullend. Gebruik geen schrijftoken op de laptops. De bestaande CAD-module, poort 8090 en Chrome-profiel blijven gelijk.

Na toepassen van de Nix-configuratie kan de beheerder testen dat de **CAD-output** zonder compileren wordt opgehaald:

```bash
nix build --max-jobs 0 --option builders "" \
  github:JuniorIOT-NL/junior-iot-cad/junior-iot-v0.2-nix#junior-iot-cad
readlink -f result
```

Verwacht de bovengenoemde Nix-storepath. Een laptop waarop de CAD-output al lokaal aanwezig is, bewijst hiermee niet dat de cache daadwerkelijk gedownload werd; gebruik de frisse CI-runner als downloadsbewijs, of een schone pilotlaptop. Verwijder geen bestaande NixOS-generaties of ontwerpgegevens voor deze test. Maak eerst back-ups van belangrijke .lyl-ontwerpen. De NixOS-pilot blijft een handmatige acceptatietest (zo nodig via `nixos-rebuild test`). De eerste installatie vereist internet, daarna werkt de lokale applicatie offline.

Bewaar de cache-instellingen centraal in het laptopbeheer zodra de pilot slaagt; gebruik geen automatische uitrol naar 250 systemen zonder acceptatie. De gratis Cachix-opensourceopslag heeft een limiet; bewaak die en reserveer voldoende opslag voor oudere versies. De optionele Cachix Deploy-agent is niet nodig voor deze aanpak.
