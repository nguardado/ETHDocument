// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DocumentRegistry
 * @dev Contrato para almacenar y verificar la autenticidad de documentos.
 */
contract DocumentRegistry {
    
    struct Document {
        bytes32 docHash;
        uint256 timestamp;
        address signer;
        bytes signature;
    }

    mapping(bytes32 => Document) private _documents; // Se hizo privada para forzar el uso de getDocumentInfo
    bytes32[] private _documentHashes; // Array para llevar la cuenta y obtener por índice

    event DocumentStored(bytes32 indexed docHash, address indexed signer, uint256 timestamp);

    modifier documentNotExists(bytes32 _hash) {
        require(_documents[_hash].signer == address(0), "Document already exists");
        _;
    }

    modifier documentExists(bytes32 _hash) {
        require(_documents[_hash].signer != address(0), "Document does not exist");
        _;
    }

    // 1. Almacenar documento
    function storeDocumentHash(
        bytes32 _hash,
        uint256 _timestamp,
        bytes memory _signature,
        address _signer
    ) external documentNotExists(_hash) {
        require(_hash != bytes32(0), "El hash no puede estar vacio");
        require(_signature.length > 0, "La firma no puede estar vacia");
        require(_signer != address(0), "El firmante no puede ser la direccion cero");

        _documents[_hash] = Document({
            docHash: _hash,
            timestamp: _timestamp,
            signer: _signer,
            signature: _signature
        });

        _documentHashes.push(_hash);

        emit DocumentStored(_hash, _signer, _timestamp);
    }

    // 2. Verificar documento (compara en storage)
    function verifyDocument(
        bytes32 _hash,
        address _signer,
        bytes memory _signature
    ) external view returns (bool) {
        Document memory doc = _documents[_hash];
        
        if (doc.signer == address(0)) {
            return false; // El documento no existe
        }

        // Comparamos el signer y la firma almacenada
        // keccak256 es la forma estándar de comparar arrays de bytes dinámicos en Solidity
        bool isSignerMatch = doc.signer == _signer;
        bool isSignatureMatch = keccak256(doc.signature) == keccak256(_signature);

        return isSignerMatch && isSignatureMatch;
    }

    // 3. Obtener información
    function getDocumentInfo(bytes32 _hash) external view documentExists(_hash) returns (Document memory) {
        return _documents[_hash];
    }

    // 4. Verificar si existe
    function isDocumentStored(bytes32 _hash) external view returns (bool) {
        return _documents[_hash].signer != address(0);
    }

    // 5. Contar documentos
    function getDocumentCount() external view returns (uint256) {
        return _documentHashes.length;
    }

    // 6. Obtener por índice
    function getDocumentHashByIndex(uint256 _index) external view returns (bytes32) {
        require(_index < _documentHashes.length, "Indice fuera de rango");
        return _documentHashes[_index];
    }
}
