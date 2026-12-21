{
  description = "Junior IOT CAD V0.2 – Layerling for NixOS";
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.11";

  inputs.cadSource = {
    url = "github:JuniorIOT-NL/junior-iot-cad/0c8428f7e4e3bfd94e474d63cdb2deaeff4060cc";
    flake = false;
  };

  outputs = { self, nixpkgs, cadSource }:
    let
      system = "x86_64-linux";
      pkgs = import nixpkgs { inherit system; };
      cad = pkgs.callPackage ./nix/package.nix { inherit cadSource; };
      moduleTest = nixpkgs.lib.nixosSystem {
        inherit system;
        modules = [
          self.nixosModules.default
          {
            system.stateVersion = "26.11";
            services.junior-iot-cad.enable = true;
          }
        ];
      };
      c = moduleTest.config;
      vhost = c.services.nginx.virtualHosts."junior-iot-cad";
    in {
      packages.${system} = {
        default = cad;
        junior-iot-cad = cad;
      };
      nixosModules.default = import ./nix/module.nix self;
      nixosModules.junior-iot-cad = self.nixosModules.default;
      checks.${system}.module =
        assert c.services.nginx.enable;
        assert builtins.length vhost.listen == 1;
        assert (builtins.head vhost.listen).addr == "127.0.0.1";
        assert (builtins.head vhost.listen).port == 8090;
        assert vhost.root == "${cad}";
        pkgs.runCommand "junior-iot-cad-module-check" {} ''
          touch "$out"
        '';
    };
}
