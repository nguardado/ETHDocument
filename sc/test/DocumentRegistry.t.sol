// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test, console2} from "forge-std/Test.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

contract DocumentRegistryTest is Test {
    DocumentRegistry public registry;

    address public user1;
    address public user2;

    event DocumentStored(bytes32 indexed docHash, address indexed signer, uint256 timestamp);

    function setUp() public {
        registry = new DocumentRegistry();
        user1 = makeAddr("user1");
        user2 = makeAddr("user2");
    }

    // 1. Almacenar documento correctamente
    function test_StoreDocument_Success() public {
        bytes32 docHash = keccak256(abi.encodePacked("Doc1"));
        bytes memory signature = hex"deadbeef";
        uint256 timestamp = block.timestamp;

        vm.startPrank(user1);
        vm.expectEmit(true, true, false, true);
        emit DocumentStored(docHash, user1, timestamp);
        registry.storeDocumentHash(docHash, timestamp, signature, user1);
        vm.stopPrank();

        assertTrue(registry.isDocumentStored(docHash));
    }

    // 2. Verificar documento existente
    function test_VerifyDocument_ReturnsTrue() public {
        bytes32 docHash = keccak256(abi.encodePacked("Doc2"));
        bytes memory signature = hex"abcd";
        
        vm.startPrank(user1);
        registry.storeDocumentHash(docHash, block.timestamp, signature, user1);
        vm.stopPrank();

        assertTrue(registry.verifyDocument(docHash, user1, signature));
    }

    // 3. Revisión de firmas/autenticidad
    function test_VerifyDocument_ReturnsFalse_WhenWrongSignature() public {
        bytes32 docHash = keccak256(abi.encodePacked("Doc3"));
        bytes memory signature = hex"1234";
        
        vm.startPrank(user1);
        registry.storeDocumentHash(docHash, block.timestamp, signature, user1);
        vm.stopPrank();

        assertFalse(registry.verifyDocument(docHash, user1, hex"9999")); // Mala firma
        assertFalse(registry.verifyDocument(docHash, user2, signature)); // Mal signer
    }

    // 4. Rechazar documentos duplicados
    function test_RevertIf_DocumentAlreadyRegistered() public {
        bytes32 docHash = keccak256(abi.encodePacked("Doc4"));
        bytes memory signature = hex"1234";

        vm.startPrank(user1);
        registry.storeDocumentHash(docHash, block.timestamp, signature, user1);
        
        vm.expectRevert("Document already exists");
        registry.storeDocumentHash(docHash, block.timestamp, signature, user1);
        vm.stopPrank();
    }

    // 5. Obtener información correcta
    function test_GetDocumentInfo_Success() public {
        bytes32 docHash = keccak256(abi.encodePacked("Doc5"));
        bytes memory signature = hex"1234";
        uint256 timestamp = block.timestamp;

        vm.startPrank(user1);
        registry.storeDocumentHash(docHash, timestamp, signature, user1);
        vm.stopPrank();

        DocumentRegistry.Document memory doc = registry.getDocumentInfo(docHash);
        assertEq(doc.docHash, docHash);
        assertEq(doc.timestamp, timestamp);
        assertEq(doc.signer, user1);
        assertEq(doc.signature, signature);
    }

    // 6. Rechazar documentos inexistentes (getDocumentInfo usa el modifier)
    function test_RevertIf_GetDocumentInfo_NotExists() public {
        bytes32 fakeHash = keccak256(abi.encodePacked("Fake"));
        vm.expectRevert("Document does not exist");
        registry.getDocumentInfo(fakeHash);
    }

    // 7. Contar documentos
    function test_GetDocumentCount() public {
        assertEq(registry.getDocumentCount(), 0);

        vm.startPrank(user1);
        registry.storeDocumentHash(keccak256(abi.encodePacked("A")), block.timestamp, hex"01", user1);
        registry.storeDocumentHash(keccak256(abi.encodePacked("B")), block.timestamp, hex"01", user1);
        vm.stopPrank();

        assertEq(registry.getDocumentCount(), 2);
    }

    // 8. Iterar por índice
    function test_GetDocumentHashByIndex() public {
        bytes32 hash1 = keccak256(abi.encodePacked("C"));
        bytes32 hash2 = keccak256(abi.encodePacked("D"));

        vm.startPrank(user1);
        registry.storeDocumentHash(hash1, block.timestamp, hex"01", user1);
        registry.storeDocumentHash(hash2, block.timestamp, hex"01", user1);
        vm.stopPrank();

        assertEq(registry.getDocumentHashByIndex(0), hash1);
        assertEq(registry.getDocumentHashByIndex(1), hash2);
    }

    // 9. Edge-case: Hash cero
    function test_RevertIf_ZeroHash() public {
        vm.startPrank(user1);
        vm.expectRevert("El hash no puede estar vacio");
        registry.storeDocumentHash(bytes32(0), block.timestamp, hex"01", user1);
        vm.stopPrank();
    }

    // 10. Edge-case: Firma vacía
    function test_RevertIf_EmptySignature() public {
        bytes32 docHash = keccak256(abi.encodePacked("F"));
        vm.startPrank(user1);
        vm.expectRevert("La firma no puede estar vacia");
        registry.storeDocumentHash(docHash, block.timestamp, new bytes(0), user1);
        vm.stopPrank();
    }

    // 11. Edge-case: Signer cero
    function test_RevertIf_ZeroSigner() public {
        bytes32 docHash = keccak256(abi.encodePacked("G"));
        // No enviamos vm.startPrank() o enviamos el address(0)
        vm.expectRevert("El firmante no puede ser la direccion cero");
        registry.storeDocumentHash(docHash, block.timestamp, hex"01", address(0));
    }
}
