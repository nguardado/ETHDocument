"use client";

import React, { useState } from "react";
import { useMetaMask } from "../contexts/MetaMaskContext";
import { FileUploader } from "../components/FileUploader";
import { DocumentSigner } from "../components/DocumentSigner";
import { DocumentVerifier } from "../components/DocumentVerifier";
import { DocumentHistory } from "../components/DocumentHistory";
import { Wallet, LogOut, ShieldCheck } from "lucide-react";

export default function Home() {
  // Requerimiento 4: Renderizado condicional por tab
  const [activeTab, setActiveTab] = useState("upload");
  
  // Estado local para compartir el Hash entre hijos
  const [currentHash, setCurrentHash] = useState<string>("");
  
  const { wallets, currentWallet, connect, disconnect, switchWallet } = useMetaMask();

  // Requerimiento 1: Tabs de navegación
  const tabs = [
    { id: 'upload', label: 'Upload & Sign' },
    { id: 'verify', label: 'Verify' },
    { id: 'history', label: 'History' }
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f172a] to-[#1e1b4b] text-slate-200 font-sans p-4 sm:p-8 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* CABECERA */}
        <header className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]">
              <ShieldCheck className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-300">
                dApp Vault
              </h1>
              <p className="text-xs text-slate-400 font-medium tracking-wider uppercase">Ethereum Registry</p>
            </div>
          </div>

          {/* Requerimientos 2 y 3: Selector de wallet y Estado de conexión */}
          <div className="flex items-center gap-4 w-full md:w-auto">
             {!currentWallet ? (
               <div className="relative w-full md:w-auto">
                 <select 
                   className="w-full appearance-none cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 pr-10 pl-6 rounded-xl outline-none shadow-lg"
                   onChange={(e) => connect(Number(e.target.value))}
                   defaultValue=""
                 >
                   <option value="" disabled>Connect Wallet</option>
                   {wallets.map((w, i) => (
                      <option key={i} value={i} className="text-black">
                        Wallet {i} ({w.address.slice(0,6)}...)
                      </option>
                   ))}
                 </select>
                 <Wallet className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white opacity-80 pointer-events-none" />
               </div>
             ) : (
               <div className="flex items-center justify-between w-full md:w-auto gap-4 bg-black/40 px-4 py-3 rounded-xl border border-white/10 shadow-inner">
                  {/* Indicador visual de conexión */}
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" title="Connected" />
                    
                    {/* Cambiar de wallet dinámicamente + Mostrar wallet actual */}
                    <select
                       className="appearance-none bg-transparent outline-none cursor-pointer text-sm font-mono text-emerald-300 hover:text-emerald-200"
                       onChange={(e) => switchWallet(Number(e.target.value))}
                       value={wallets.findIndex(w => w.address === currentWallet.address)}
                    >
                       {wallets.map((w, i) => (
                          <option key={i} value={i} className="text-black">
                            {w.address.slice(0,6)}...{w.address.slice(-4)}
                          </option>
                       ))}
                    </select>
                  </div>
                  
                  <button 
                    onClick={disconnect} 
                    className="p-1.5 rounded-md bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    title="Disconnect"
                  >
                     <LogOut className="w-4 h-4" />
                  </button>
               </div>
             )}
          </div>
        </header>

        {/* CONTROLES DE PESTAÑAS (Tabs) */}
        <div className="flex gap-2 p-1.5 bg-black/30 border border-white/5 rounded-2xl backdrop-blur-xl w-fit mx-auto lg:mx-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 sm:px-8 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                activeTab === tab.id 
                  ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg" 
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* RENDERIZADO CONDICIONAL POR TAB */}
        <div className="relative">
          {activeTab === 'upload' && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FileUploader 
                  onHashCalculated={(hash) => {
                    setCurrentHash(hash);
                  }} 
                />
                <div className="h-full">
                  <DocumentSigner hash={currentHash} />
                </div>
             </div>
          )}
          
          {activeTab === 'verify' && (
             <div className="max-w-3xl mx-auto">
                <DocumentVerifier />
             </div>
          )}

          {activeTab === 'history' && (
             <div>
                <DocumentHistory />
             </div>
          )}
        </div>
        
      </div>
    </main>
  );
}
