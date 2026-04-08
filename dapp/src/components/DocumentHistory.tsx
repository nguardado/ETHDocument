"use client";

import React, { useEffect, useState } from "react";
import { useContract } from "../hooks/useContract";
import { Clock, History, ExternalLink, Loader2 } from "lucide-react";

interface Record {
  hash: string;
  signer: string;
  timestamp: string;
  signaturePreview: string;
}

export function DocumentHistory() {
  const { getDocumentCount, getDocumentHashByIndex, getDocumentInfo } = useContract();
  
  const [records, setRecords] = useState<Record[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      setIsLoading(true);
      const count = await getDocumentCount();
      
      const temps: Record[] = [];
      // Lo recorremos en reverso para mostrar los mas nuevos primero
      for (let i = count - 1; i >= 0; i--) {
        const hash = await getDocumentHashByIndex(i);
        const info = await getDocumentInfo(hash);
        
        temps.push({
          hash: hash,
          signer: info.signer,
          timestamp: new Date(Number(info.timestamp) * 1000).toLocaleString(),
          signaturePreview: `${info.signature.slice(0, 10)}...${info.signature.slice(-8)}`
        });
      }
      setRecords(temps);
    } catch (error) {
      console.error("No se pudo cargar el historial", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Traer la info en cuanto el componente monte
  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl col-span-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <History className="text-emerald-400" /> Trazabilidad Inmutable
        </h3>
        <button onClick={fetchHistory} className="text-sm flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          <Clock className="w-4 h-4"/> Refrescar Tabla
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-gray-400 text-sm">
              <th className="py-4 px-4 font-semibold w-1/4"># Hash del Archivo</th>
              <th className="py-4 px-4 font-semibold w-1/4">Firmante Original</th>
              <th className="py-4 px-4 font-semibold">Sello de Tiempo</th>
              <th className="py-4 px-4 font-semibold">Firma Criptográfica</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto m-2"/> Obteniendo registros de la EVM...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">
                  La blockchain está vacía. Sé el primero en registrar un documento.
                </td>
              </tr>
            ) : (
              records.map((r, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 font-mono text-xs text-emerald-200/80 truncate max-w-[150px]">
                     {r.hash}
                  </td>
                  <td className="py-4 px-4 font-mono text-sm text-blue-200">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                      {r.signer.slice(0, 6)}...{r.signer.slice(-4)}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-300">
                    {r.timestamp}
                  </td>
                  <td className="py-4 px-4 font-mono text-xs text-purple-300">
                    {r.signaturePreview}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
