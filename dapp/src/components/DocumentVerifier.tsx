"use client";

import React, { useState } from "react";
import { ethers } from "ethers";
import { useContract } from "../hooks/useContract";
import { Search, FileCheck, FileX, Fingerprint, Loader2 } from "lucide-react";

export function DocumentVerifier() {
  const { isDocumentStored, getDocumentInfo } = useContract();
  
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [signerAddress, setSignerAddress] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "loading" | "valid" | "invalid">("idle");
  const [resultMsg, setResultMsg] = useState("");

  const handleFileScrape = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setStatus("idle");
    const arrayBuffer = await file.arrayBuffer();
    const docHash = ethers.keccak256(new Uint8Array(arrayBuffer));
    setFileHash(docHash);
  };

  const verify = async () => {
    if (!fileHash || !signerAddress) {
       setStatus("invalid");
       setResultMsg("Faltan datos por proveer.");
       return;
    }

    setStatus("loading");
    try {
      // 4. Consultar si existe
      const exists = await isDocumentStored(fileHash);
      
      if (!exists) {
        setStatus("invalid");
        setResultMsg("❌ Inválido: Documento no encontrado en la Blockchain.");
        return;
      }

      // 5. Obtener Info
      const docInfo = await getDocumentInfo(fileHash);

      // 6. Comparar firmante real contra el esperado
      if (docInfo.signer.toLowerCase() === signerAddress.toLowerCase()) {
        setStatus("valid");
        const date = new Date(Number(docInfo.timestamp) * 1000).toLocaleString();
        setResultMsg(`✅ Válido: Firmado originalmente por ${docInfo.signer} el ${date}`);
      } else {
         setStatus("invalid");
         setResultMsg(`❌ Inválido: El documento existe, pero fue firmado por otra persona: ${docInfo.signer}`);
      }

    } catch (error) {
      console.error(error);
      setStatus("invalid");
      setResultMsg("❌ Hubo un error de lectura en el contrato.");
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl transition-all">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Search className="text-amber-400" /> Panel de Verificación
      </h3>

      <div className="space-y-4">
        {/* Requerimiento 1: Input Mágico */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Paso 1: Sube el Documento Duda</label>
          <input 
            type="file" 
            onChange={handleFileScrape} 
            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-500/20 file:text-amber-200 hover:file:bg-amber-500/30 cursor-pointer"
          />
          {fileHash && (
             <p className="mt-2 text-xs text-amber-500/80 font-mono break-all">{fileHash}</p>
          )}
        </div>

        {/* Requerimiento 2: Input para firmante */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Paso 2: ¿Quién decía ser el firmante?</label>
          <input 
            type="text" 
            placeholder="0x..." 
            value={signerAddress}
            onChange={(e) => setSignerAddress(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm"
          />
        </div>

        <button 
          onClick={verify}
          disabled={!fileHash || !signerAddress || status === "loading"}
          className="w-full mt-4 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-3 px-6 rounded-xl transition-all active:scale-95 disabled:opacity-50"
        >
          {status === "loading" ? <Loader2 className="animate-spin" /> : <Fingerprint />}
          Auditar en Blockchain
        </button>

        {/* Requerimiento 7: Resultados Visuales */}
        {status === "valid" && (
           <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-start gap-3 text-green-300">
             <FileCheck className="w-6 h-6 flex-shrink-0" />
             <p className="text-sm font-medium">{resultMsg}</p>
           </div>
        )}
        
        {status === "invalid" && (
           <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 text-red-300">
             <FileX className="w-6 h-6 flex-shrink-0" />
             <p className="text-sm font-medium">{resultMsg}</p>
           </div>
        )}
      </div>
    </div>
  );
}
