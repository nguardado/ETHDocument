"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { ethers } from "ethers";

// Default Mnemonic de Foundry/Anvil en caso de no proveerse en .env
const ANVIL_MNEMONIC = process.env.NEXT_PUBLIC_MNEMONIC || "test test test test test test test test test test test junk";

export interface WalletInfo {
  address: string;
  privateKey: string;
}

interface MetaMaskContextType {
  wallets: WalletInfo[];
  currentWallet: WalletInfo | null;
  provider: ethers.JsonRpcProvider;
  connect: (walletIndex: number) => void;
  disconnect: () => void;
  switchWallet: (walletIndex: number) => void;
  signMessage: (message: string | Uint8Array) => Promise<string>;
  getSigner: () => ethers.Wallet | null;
}

const MetaMaskContext = createContext<MetaMaskContextType | undefined>(undefined);

export const MetaMaskProvider = ({ children }: { children: ReactNode }) => {
  const [wallets, setWallets] = useState<WalletInfo[]>([]);
  const [currentWallet, setCurrentWallet] = useState<WalletInfo | null>(null);

  // 2. Crear JsonRpcProvider dirigido hacia Anvil local
  // Al no depender de window.ethereum, podemos testear todo internamente simulando monederos.
  const provider = new ethers.JsonRpcProvider("http://localhost:8545");

  useEffect(() => {
    try {
      // 1. Derivar wallets dinámicamente desde el mnemonic de Anvil
      const derivedWallets = Array.from({ length: 10 }, (_, i) => {
        const path = `m/44'/60'/0'/0/${i}`;
        // ethers V6 permite inicializar un HDNodeWallet usando su frase semilla (mnemonic) y ruta
        const wallet = ethers.HDNodeWallet.fromPhrase(ANVIL_MNEMONIC, undefined, path);
        return { address: wallet.address, privateKey: wallet.privateKey };
      });
      setWallets(derivedWallets);
    } catch (error) {
      console.error("No se pudieron derivar las wallets de Anvil:", error);
    }
  }, []);

  // 3. Funciones core del Contexto

  const connect = (walletIndex: number) => {
    if (wallets[walletIndex]) {
      setCurrentWallet(wallets[walletIndex]);
    }
  };

  const disconnect = () => {
    setCurrentWallet(null);
  };

  const switchWallet = (walletIndex: number) => {
    // switchWallet es lógicamente equivalente a connect en esta maqueta sin extensión
    connect(walletIndex);
  };

  const getSigner = () => {
    if (!currentWallet) return null;
    // Retornamos una nueva instancia de Wallet conectada al provider local usando la info derivada
    return new ethers.Wallet(currentWallet.privateKey, provider);
  };

  const signMessage = async (message: string | Uint8Array) => {
    const signer = getSigner();
    if (!signer) throw new Error("Debes conectar tu wallet primero");
    
    // El signer nativo de Ethers maneja la firma ECDSA del mensaje automágicamente
    return await signer.signMessage(message);
  };

  return (
    <MetaMaskContext.Provider
      value={{
        wallets,
        currentWallet,
        provider,
        connect,
        disconnect,
        switchWallet,
        signMessage,
        getSigner,
      }}
    >
      {children}
    </MetaMaskContext.Provider>
  );
};

export const useMetaMask = () => {
  const context = useContext(MetaMaskContext);
  if (context === undefined) {
    throw new Error("useMetaMask debe usarse adentro de un MetaMaskProvider (usualmente envolviendo Layout.tsx)");
  }
  return context;
};
