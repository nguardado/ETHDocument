"use client";

import { ethers } from "ethers";
import { useMetaMask } from "../contexts/MetaMaskContext";

// Definimos la interfaz del Smart Contract (Human-readable ABI soportado nativamente por Ethers v6)
// Esto evita la pesadilla de mantener archivos JSON enormes en el front.
const ABI = [
  "function storeDocumentHash(bytes32 _hash, uint256 _timestamp, bytes _signature, address _signer) external",
  "function verifyDocument(bytes32 _hash, address _signer, bytes _signature) external view returns (bool)",
  "function getDocumentInfo(bytes32 _hash) external view returns (tuple(bytes32 docHash, uint256 timestamp, address signer, bytes signature))",
  "function isDocumentStored(bytes32 _hash) external view returns (bool)",
  "function getDocumentCount() external view returns (uint256)",
  "function getDocumentHashByIndex(uint256 _index) external view returns (bytes32)"
];

// Ojo! Colocamos temporalmente la dirección canónica por defecto que genera Anvil en el despliegue #0
// La regla estándar es leer esto desde variables de entorno.
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x5fbdb2315678afecb367f032d93f642f64180aa3";

export function useContract() {
  // Extraemos lo necesario desde nuestro MetaMaskContext
  const { provider, getSigner } = useMetaMask();

  // 1. Instanciamos el contrato en modo "Lectura" (vinculado a provider general, no a un Signer particular)
  const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

  // 2. Funciones de ESCRITURA (Las que escriben o insertan datos y pagan GAS)
  const storeDocumentHash = async (hash: string, timestamp: number, signature: string, signerAddress: string) => {
    const signer = getSigner();
    if (!signer) throw new Error("Acción rechazada: Debes seleccionar una cuenta para poder transaccionar.");
    
    // Vinculamos transitoriamente al usuario que va a pagar y firmar
    const contractWithSigner = contract.connect(signer) as ethers.Contract;
    
    const tx = await contractWithSigner.storeDocumentHash(hash, timestamp, signature, signerAddress);
    return await tx.wait(); // Esperemos confirmación en la blockchain
  };

  // 3. Funciones de LECTURA (Consultas gratuitas, por eso usan directamente `contract` global)
  const getDocumentInfo = async (hash: string) => {
    return await contract.getDocumentInfo(hash);
  };

  const isDocumentStored = async (hash: string): Promise<boolean> => {
    return await contract.isDocumentStored(hash);
  };

  const getDocumentCount = async (): Promise<number> => {
    // Ethers devuelve BigInts usualmente, lo casteamos a Number nativo de JS
    const count = await contract.getDocumentCount();
    return Number(count);
  };

  const getDocumentHashByIndex = async (index: number): Promise<string> => {
    return await contract.getDocumentHashByIndex(index);
  };

  const verifyDocument = async (hash: string, signerAddress: string, signature: string): Promise<boolean> => {
    return await contract.verifyDocument(hash, signerAddress, signature);
  };

  return {
    contractAddress: CONTRACT_ADDRESS,
    storeDocumentHash,
    getDocumentInfo,
    isDocumentStored,
    getDocumentCount,
    getDocumentHashByIndex,
    verifyDocument
  };
}
