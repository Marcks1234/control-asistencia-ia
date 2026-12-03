"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { obtenerFechaHoy } from "@/lib/dateUtils";

interface TopBarProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onQuickAsk?: (pregunta: string) => void;
  onOpenMobileMenu?: () => void;
}

export default function TopBar({ searchQuery = "", onSearchChange, onQuickAsk, onOpenMobileMenu }: TopBarProps) {
  const [fechaHoy, setFechaHoy] = useState<string>(obtenerFechaHoy);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setFechaHoy(obtenerFechaHoy());
  }, []);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim() && onQuickAsk) {
      onQuickAsk(`Consultar información de: ${searchQuery.trim()}`);
      onSearchChange?.("");
    }
  };

  const handleAiButtonClick = () => {
    if (onQuickAsk && pathname === "/asistente-ia") {
      onQuickAsk("Generar resumen del día");
    } else {
      router.push("/asistente-ia");
    }
  };

  return (
    <header className="h-14 sm:h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4 shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-2xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú de navegación"
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95 transition cursor-pointer shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100/80 border border-slate-200/60 text-xs font-semibold text-slate-700 shrink-0">
          <span suppressHydrationWarning>{fechaHoy}</span>
        </div>

        <div className="relative flex-1 min-w-0 max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Buscar empleado, DNI o evento..."
            className="w-full px-3 sm:px-4 py-2 rounded-xl bg-slate-100/70 border border-transparent focus:border-blue-500/40 focus:bg-white text-xs text-slate-700 placeholder:text-slate-400 focus:outline-hidden transition"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleAiButtonClick}
        className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-[#0B57D0] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition active:scale-95 cursor-pointer shrink-0"
      >
        <span>Asistente</span>
      </button>
    </header>
  );
}
