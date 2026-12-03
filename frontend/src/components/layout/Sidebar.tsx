"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthUser } from "@/hooks/useAuthUser";

interface SidebarProps {
  activeItem?: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "personal", label: "Gestión de Personal", href: "/agregado-prueba" },
  { id: "entradas-salidas", label: "Entradas / Salidas", href: "/entradas-salidas" },
  { id: "asistente-ia", label: "Asistente", href: "/asistente-ia" },
  { id: "camaras-ia", label: "Cámaras", href: "/camaras" },
  { id: "reportes", label: "Reportes", href: "/reportes" },
];

export default function Sidebar({ activeItem, mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const usuario = useAuthUser();

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const manejarCerrarSesion = async () => {
    onCloseMobile?.();
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("asistencia_jwt");
    localStorage.removeItem("asistencia_usuario");
    router.push("/#login");
  };

  const renderContent = (isMobile = false) => (
    <>
      <div className="flex-1 overflow-y-auto">
        <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-2">
          <Link href="/" onClick={() => isMobile && onCloseMobile?.()} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] flex items-center justify-center text-white shadow-sm font-black text-sm shrink-0">
              AI
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-[15px] tracking-tight text-slate-900">
                Asistencia<span className="text-[#1D4ED8]">AI</span>
              </div>
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase mt-0.5">
                Control &amp; Asistencia
              </div>
            </div>
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="px-5 pt-2 pb-2">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Navegación Principal
          </span>
        </div>

        <nav className="px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeItem === item.id ||
              (item.id === "personal" && activeItem === "agregado-prueba") ||
              pathname === item.href ||
              pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => isMobile && onCloseMobile?.()}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all active:scale-98 ${
                  isActive
                    ? "bg-[#0B1120] text-white font-semibold shadow-xs"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-100 space-y-1">
        <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-200/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-amber-600 text-white font-bold text-xs flex items-center justify-center shrink-0" suppressHydrationWarning>
              {usuario.iniciales}
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate" suppressHydrationWarning>{usuario.nombreCompleto}</div>
              <div className="text-[11px] text-slate-400 truncate" suppressHydrationWarning>{usuario.rol}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={manejarCerrarSesion}
            title="Cerrar sesión"
            className="text-xs text-slate-400 hover:text-red-600 px-2 py-1 rounded-md hover:bg-slate-200/50 transition cursor-pointer font-medium shrink-0"
          >
            Salir
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-slate-200/80 flex-col justify-between min-h-dvh select-none">
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Menú principal">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs animate-backdrop-in"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-dvh bg-white border-r border-slate-200/80 flex flex-col justify-between shadow-2xl animate-slide-right select-none">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
