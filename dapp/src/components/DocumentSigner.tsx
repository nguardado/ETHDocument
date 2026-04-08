"use client";

import React, { useState } from "react";
import { ethers } from "ethers";
import { useMetaMask } from "../contexts/MetaMaskContext";
import { useContract } from "../hooks/useContract";
import { PenTool, Database, Lock, Loader2, CheckCircle } from "lucide-react";

export function DocumentSigner({ hash }: { hash: string }) {
  const { currentWallet, signMessage } = useMetaMask();
  const { storeDocumentHash } = useContract();
  
  const [signature, setSignature] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "signing" | "signed" | "storing" | "completed">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSign = async () => {
    if (!hash) return;
    try {
      // Requerimiento 2: Alert de qué se firmará
      const confirmSign = window.confirm(`¿Estás seguro de firmar criptográficamente el hash:\n\n${hash}\n\nCon la cuenta: ${currentWallet?.address}?`);
      if(!confirmSign) return;

      setStatus("signing");
      setErrorMsg("");
      
      // La regla de oro en Solidity es firmar los bytes, Ethers lo maneja bien con getBytes.
      const payloadBytes = ethers.getBytes(hash);
      const generatedSignature = await signMessage(payloadBytes);
      
      setSignature(generatedSignature);
      setStatus("signed");
      
      // Requerimiento 4: Alert de éxito con firma
      window.alert(`✅ Firma generada exitosamente:\n\n${generatedSignature.slice(0, 20)}...${generatedSignature.slice(-15)}`);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Error al firmar");
      setStatus("idle");
    }
  };

  const handleStore = async () => {
    if (!signature || !hash) return;
    try {
      // Requerimiento 6: Alert de confirmación antes de almacenar
      const confirmStore = window.confirm("Costará GAS almacenar esto en Blockchain de forma inmutable. ¿Continuar?");
      if(!confirmStore) return;

      setStatus("storing");
      setErrorMsg("");
      
      const currentTimestamp = Math.floor(Date.now() / 1000); // Segundos para Ethereum
      await storeDocumentHash(hash, currentTimestamp, signature, currentWallet!.address);
      
      setStatus("completed");
      setSignature(null);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.reason || error.message || "Rechazado por el contrato (Posiblemente ya exista)");
      setStatus("signed");
    }
  };

  if (!hash) return null;

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl transition-all">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Lock className="text-blue-400" /> Firma e Inserción
      </h3>

      {errorMsg && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg mb-4 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {status === "completed" && (
        <div className="bg-green-500/20 border border-green-500/50 text-green-200 p-4 rounded-lg mb-4 text-center">
          <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400"/>
          ¡Documento Almacenado Exitosamente en la Blockchain!
        </div>
      )}

      <div className="flex flex-col gap-3">
        {status === "idle" || status === "signing" ? (
          <button 
            onClick={handleSign}
            disabled={status === "signing" || !currentWallet}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-transform active:scale-95 disabled:opacity-50"
          >
            {status === "signing" ? <Loader2 className="animate-spin" /> : <PenTool />}
            {currentWallet ? "Firmar Hash del Documento" : "Conecta una Wallet Arriba Primero"}
          </button>
        ) : status === "signed" || status === "storing" ? (
          <div className="space-y-4">
             <div className="p-3 bg-black/40 rounded border border-blue-500/30 overflow-hidden">
               <p className="text-xs text-gray-400 mb-1">Tu Firma Local:</p>
               <p className="text-sm font-mono text-blue-200 truncate">{signature}</p>
             </div>
             
             <button 
              onClick={handleStore}
              disabled={status === "storing"}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 px-6 rounded-xl transition-transform active:scale-95 disabled:opacity-50"
             >
              {status === "storing" ? <Loader2 className="animate-spin" /> : <Database />}
              Store on Blockchain
             </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
