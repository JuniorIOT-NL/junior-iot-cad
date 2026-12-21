# Local, account-free CAD on NixOS; reuses the LENOVO-021 origin.
self:
{ config, lib, pkgs, ... }:
let
  cfg = config.services.junior-iot-cad;
  url = "http://localhost:${toString cfg.port}/";
  browser = lib.escapeShellArg cfg.browserCommand;
  launcher = pkgs.writeShellScriptBin "junior-iot-cad" ''
    if command -v ${browser} >/dev/null 2>&1; then
      exec ${browser} --app=${lib.escapeShellArg url}
    fi
    exec ${pkgs.xdg-utils}/bin/xdg-open ${lib.escapeShellArg url}
  '';
  desktop = pkgs.makeDesktopItem {
    name = "junior-iot-cad";
    desktopName = "Junior IOT CAD V0.2";
    comment = "Ontwerp in 3D met Junior IOT";
    exec = "${launcher}/bin/junior-iot-cad";
    icon = "${cfg.package}/assets/junior-iot/Junior-IOT-vierkant-760x760.png";
    terminal = false;
    categories = [ "Education" "Graphics" "3DGraphics" ];
  };
in {
  options.services.junior-iot-cad = {
    enable = lib.mkEnableOption "Junior IOT CAD (local nginx web app)";
    package = lib.mkOption {
      type = lib.types.package;
      default = self.packages.${pkgs.stdenv.hostPlatform.system}.default;
      defaultText = lib.literalExpression "junior-iot-cad.packages.${pkgs.stdenv.hostPlatform.system}.default";
      description = "The versioned Junior IOT CAD static web export.";
    };
    port = lib.mkOption {
      type = lib.types.port;
      default = 8090;
      description = "Loopback HTTP port; keep the same port for existing browser projects.";
    };
    browserCommand = lib.mkOption {
      type = lib.types.str;
      default = "google-chrome-stable";
      description = "Browser executable (Chrome/Chromium app mode). If unavailable, open the system default browser.";
    };
  };

  config = lib.mkIf cfg.enable {
    assertions = [{
      assertion = cfg.port >= 1024;
      message = "Junior IOT CAD requires an unprivileged loopback port (1024–65535).";
    }];
    services.nginx = {
      enable = true;
      virtualHosts."junior-iot-cad" = {
        serverName = "localhost";
        default = true;
        listen = [{ addr = "127.0.0.1"; port = cfg.port; }];
        root = "${cfg.package}";
        locations."/".tryFiles = "$uri $uri/ =404";
      };
    };
    environment.systemPackages = [ launcher desktop ];
    # No firewall port, external listener, authentication or PHP execution.
  };
}
