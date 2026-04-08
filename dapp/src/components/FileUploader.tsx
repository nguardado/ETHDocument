"use client";

import React, { useState } from "react";
import { ethers } from "ethers";
import { UploadCloud, File as FileIcon, CheckCircle, Fingerprint } from "lucide-react";

interface FileUploaderProps {
  onHashCalculated: (hash: string) => void;
}

export function FileUploader({ onHashCalculated }: FileUploaderProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [hashValue, setHashValue] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setFileName(file.name);
    
    // Leemos el contenido como buffer para no congestionar la memoria con el data URI
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    
    // Calcular hash criptográfico Keccak-256 puro usando Ethers
    const computedHash = ethers.keccak256(bytes);
    
    setHashValue(computedHash);
    onHashCalculated(computedHash);
    setIsProcessing(false);
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] transition-all">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <UploadCloud className="text-purple-400" /> Sube tu Archivo
      </h3>
      
      <div className="relative group cursor-pointer">
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg blur opacity-25 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-500/50 rounded-xl bg-gray-900/50 hover:bg-gray-800/50 transition-colors">
          <input 
            type="file" 
            onChange={handleFileChange} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          {!fileName ? (
             <div className="text-center">
                 <UploadCloud className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                 <p className="text-gray-300 font-medium">Arrastra o haz clic para subir</p>
                 <p className="text-sm text-gray-500 mt-1">Soporta cualquier tipo de formato</p>
             </div>
          ) : (
            <div className="text-center w-full">
              {isProcessing ? (
                <div className="animate-spin w-8 h-8 mx-auto border-4 border-purple-500 border-t-transparent rounded-full mb-2"></div>
              ) : (
                <FileIcon className="w-12 h-12 text-blue-400 mx-auto mb-3" />
              )}
              <p className="text-green-400 font-bold flex justify-center items-center gap-2">
                <CheckCircle className="w-5 h-5"/> {fileName}
              </p>
              
              {hashValue && (
                <div className="mt-4 p-3 bg-black/40 rounded-lg border border-white/5 break-all text-left">
                  <p className="text-xs text-gray-400 flex items-center gap-1 mb-1 font-mono uppercase tracking-wider">
                    <Fingerprint className="w-3 h-3"/> Keccak-256 Hash Generado:
                  </p>
                  <p className="text-sm font-mono text-purple-200">{hashValue}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
