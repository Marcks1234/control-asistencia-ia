"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200/80">
      <div className="max-w-6xl mx-auto flex justify-between items-center py-3 px-4 sm:px-6 gap-2">
        <Link href="/" className="flex items-center space-x-2 shrink-0">
          <Image src="/imgs/icon_asistencIA.svg" alt="Asistencia IA" width={36} height={36} className="sm:w-10 sm:h-10" />
          <span className="font-bold text-lg sm:text-xl text-primary tracking-tight">Asistencia-IA</span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden md:flex space-x-8 text-xs font-medium text-gray-500">
          <Link href="/#Funciones" className="hover:text-gray-900 transition">
            Funciones
          </Link>
          <Link href="/#Precios" className="hover:text-gray-900 transition">
            Precios
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/#login"
            className="text-xs font-medium text-gray-600 hover:text-gray-900 px-3 py-1.5 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/registro"
            className="btn-home-page-secundary inline-flex items-center justify-center text-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Empezar Gratis
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
        >
          {menuOpen ? (
            <span className="text-sm font-bold block w-5 text-center">✕</span>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 shadow-lg animate-scale-in">
          <Link href="/#Funciones" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">
            Funciones
          </Link>
          <Link href="/#Precios" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">
            Precios
          </Link>
          <Link href="/#login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50">
            Iniciar sesión
          </Link>
          <Link
            href="/registro"
            onClick={() => setMenuOpen(false)}
            className="btn-home-page-secundary block text-center text-sm w-full mt-2"
          >
            Empezar Gratis
          </Link>
        </div>
      )}
    </header>
  );
}
