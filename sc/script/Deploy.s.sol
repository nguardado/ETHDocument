// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console2} from "forge-std/Script.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

contract Deploy is Script {
    function run() public {
        // Empezamos a transaccionar con la llave privada provista ("--private-key")
        vm.startBroadcast();
        
        // Desplegar DocumentRegistry en Anvil
        DocumentRegistry registry = new DocumentRegistry();
        
        // Loggear la dirección del contrato desplegado
        console2.log("DocumentRegistry desplegado de forma exitosa en: ", address(registry));
        
        vm.stopBroadcast();
    }
}
