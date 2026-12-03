"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";

interface AppLayoutProps {
  activeItem: string;
  children: React.ReactNode | ((searchQuery: string) => React.ReactNode);
  onQuickAsk?: (pregunta: string) => void;
  fullHeight?: boolean;
}

export default function AppLayout({
  activeItem,
  children,
  onQuickAsk,
  fullHeight = false,
}: AppLayoutProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<"checking" | "ok" | "redirecting">("checking");

  useEffect(() => {
    let cancelado = false;
    const token = typeof window !== "undefined" ? localStorage.getItem("asistencia_jwt") : null;

    fetch("/api/auth/me", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      cache: "no-store",
    })
      .then(async (res) => {
        if (cancelado) return;
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok || !data?.autenticado) {
          localStorage.removeItem("asistencia_jwt");
          localStorage.removeItem("asistencia_usuario");
          setAuthStatus("redirecting");
          router.replace("/#login");
          return;
        }
        if (data.usuario && !localStorage.getItem("asistencia_usuario")) {
          localStorage.setItem("asistencia_usuario", JSON.stringify(data.usuario));
        }
        setAuthStatus("ok");
      })
      .catch(() => {
        if (cancelado) return;
        setAuthStatus("redirecting");
        router.replace("/#login");
      });

    return () => {
      cancelado = true;
    };
  }, [router]);

  if (authStatus !== "ok") {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#F4F7FB] text-slate-600 text-xs font-medium px-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl px-6 py-4 shadow-xs flex items-center gap-3 animate-fade-up">
          <span className="w-4 h-4 border-2 border-[#1D4ED8] border-t-transparent rounded-full animate-spin" />
          <span>{authStatus === "redirecting" ? "Redirigiendo al inicio de sesión..." : "Verificando sesión..."}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${
        fullHeight ? "h-dvh overflow-hidden" : "min-h-dvh overflow-x-hidden"
      } flex bg-[#F4F7FB] text-slate-900`}
    >
      <Sidebar
        activeItem={activeItem}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />
      <div className={`flex-1 flex flex-col min-w-0 ${fullHeight ? "h-full overflow-hidden" : ""}`}>
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickAsk={onQuickAsk}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main
          className={`flex-1 px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 max-w-7xl w-full mx-auto flex flex-col animate-page-in ${
            fullHeight ? "min-h-0 overflow-hidden" : ""
          }`}
        >
          {typeof children === "function" ? children(searchQuery) : children}
        </main>
      </div>
    </div>
  );
}
