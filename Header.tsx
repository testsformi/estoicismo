import React from 'react';
import { BrainCircuit } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-stone-50/90 backdrop-blur-sm border-b border-stone-200/50 py-5 px-6 transition-all duration-300">
      <div className="max-w-3xl mx-auto flex items-center justify-center sm:justify-between">
        <div className="flex items-center gap-3 group cursor-default">
          <div className="bg-stone-900 p-2 rounded-full shadow-sm transition-transform duration-500 group-hover:scale-105">
            <BrainCircuit className="w-5 h-5 text-stone-50" strokeWidth={1.5} />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-serif font-medium text-stone-900 tracking-tight leading-none">
              Estoicismo Aplicado
            </h1>
            <span className="text-[10px] uppercase tracking-widest text-stone-500 mt-1 font-medium">
              Claridad & Razón
            </span>
          </div>
        </div>
        
        {/* Subtle status indicator, minimalist style */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 animate-pulse"></div>
          <span className="text-xs font-medium text-stone-400">Estela Activa</span>
        </div>
      </div>
    </header>
  );
};

export default Header;