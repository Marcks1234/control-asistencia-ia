"use client";

import React, { useState } from "react";
import Link from "next/link";
import { EmpleadoTardanza, MetadataMensaje } from "@/types/asistente";
import { justificarTardanzaColaborador } from "@/services/asistenteService";

interface TarjetaResumenChatProps {
  metadata: MetadataMensaje;
  onJustificado?: () => void;
}

function getEstadoBadge(emp: EmpleadoTardanza, justificadoLocal: boolean) {
  const est = justificadoLocal ? "JUSTIFICADO" : emp.estado;
  switch (est) {
    case "PRESENTE":
      return { label: "Presente", cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80" };
    case "JUSTIFICADO":
      return { label: "Justificado", cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80" };
    case "TARDANZA":
      return { label: `+${emp.minutos_tardanza}m Tardanza`, cls: "bg-amber-50 text-amber-700 border-amber-200/80" };
    default:
      return { label: "Falta", cls: "bg-rose-50 text-rose-700 border-rose-200/80" };
  }
}

export default function TarjetaResumenChat({ metadata, onJustificado }: TarjetaResumenChatProps) {
  const [cargandoId, setCargandoId] = useState<string | null>(null);
  const [justificadosLocal, setJustificadosLocal] = useState<Record<string, boolean>>({});

  const manejarJustificarRapido = async (emp: EmpleadoTardanza) => {
    if (cargandoId || justificadosLocal[emp.id] || emp.estado === "JUSTIFICADO") return;
    setCargandoId(emp.id);
    try {
      const motivo =
        emp.estado === "FALTA"
          ? "Inasistencia justificada desde reporte del Asistente"
          : "Tardanza justificada desde reporte del Asistente";
      const res = await justificarTardanzaColaborador(emp.id, motivo);
      if (res?.ok) {
        setJustificadosLocal((prev) => ({ ...prev, [emp.id]: true }));
        onJustificado?.();
      }
    } finally {
      setCargandoId(null);
    }
  };

  if (metadata.tipo === "RESUMEN_DIA" && metadata.resumenDia) {
    const r = metadata.resumenDia;
    const denom = Math.max(1, r.total);
    const pctPres = Math.round((r.presentes / denom) * 100);
    const pctTard = Math.round((r.tardanzas / denom) * 100);
    const pctAus = Math.max(0, 100 - pctPres - pctTard);

    return (
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4 card-elevate animate-fade-up w-full">
        <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-slate-900 tracking-tight">Resumen Ejecutivo de Jornada</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {r.empresa} · {r.fecha}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#1D4ED8] border border-blue-200/70 text-[11px] font-bold">
            {r.porcentajeAsistencia}% Asistencia
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
            {r.presentes > 0 && (
              <div className="bg-emerald-500 h-full transition-all" style={{ width: `${pctPres}%` }} />
            )}
            {r.tardanzas > 0 && (
              <div className="bg-amber-400 h-full transition-all" style={{ width: `${pctTard}%` }} />
            )}
            {r.ausentes > 0 && (
              <div className="bg-rose-500 h-full transition-all" style={{ width: `${pctAus}%` }} />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
            <span>
              Puntualidad sobre marcaciones: <strong className="text-slate-800">{r.porcentajePuntualidad}%</strong>
            </span>
            <span>Plantilla activa: {r.total}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: "Total", val: r.total, cls: "bg-slate-50 border-slate-200/70 text-slate-900" },
            { label: "Presentes", val: r.presentes, cls: "bg-emerald-50/70 border-emerald-200/70 text-emerald-700" },
            { label: "Tardanzas", val: r.tardanzas, cls: "bg-amber-50/70 border-amber-200/70 text-amber-700" },
            { label: "Ausentes", val: r.ausentes, cls: "bg-rose-50/70 border-rose-200/70 text-rose-700" },
          ].map((k) => (
            <div key={k.label} className={`rounded-xl border px-3 py-2.5 ${k.cls}`}>
              <div className="text-[10px] font-semibold uppercase tracking-wider opacity-80">{k.label}</div>
              <div className="text-lg font-extrabold mt-0.5">{k.val}</div>
            </div>
          ))}
        </div>

        {r.departamentos.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Desglose por departamento
            </div>
            <div className="space-y-1.5">
              {r.departamentos.map((d) => (
                <div
                  key={d.nombre}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
                >
                  <span className="font-semibold text-slate-800">{d.nombre}</span>
                  <div className="flex items-center gap-2 text-[11px] font-medium">
                    <span className="text-emerald-700">{d.presentes} pres.</span>
                    <span className="text-amber-600">{d.tardanzas} tard.</span>
                    <span className="text-rose-600">{d.ausentes} aus.</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link href="/entradas-salidas" className="font-semibold text-slate-600 hover:text-slate-900 transition">
            Ver Entradas / Salidas
          </Link>
          <Link href="/reportes" className="font-bold text-[#1D4ED8] hover:text-blue-800 transition">
            Ir a Reportes →
          </Link>
        </div>
      </div>
    );
  }

  if (metadata.tipo === "REPORTE_OPERACIONES" && metadata.reporteArea) {
    const area = metadata.reporteArea;
    const lista = metadata.empleados || [];

    return (
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4 card-elevate animate-fade-up w-full">
        <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-slate-900 tracking-tight">
              {area.esFallbackGeneral ? "Reporte General de Personal" : `Reporte · ${area.area}`}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {area.fecha} · {area.total} {area.total === 1 ? "colaborador" : "colaboradores"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
              {area.presentes} Presentes
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70">
              {area.tardanzas} Tardanzas
            </span>
            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70">
              {area.ausentes} Ausentes
            </span>
          </div>
        </div>

        {lista.length === 0 ? (
          <div className="py-5 text-center text-xs text-slate-400">
            No hay colaboradores registrados todavía en esta empresa.
          </div>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
            {lista.map((emp) => {
              const justif = Boolean(justificadosLocal[emp.id]) || emp.estado === "JUSTIFICADO";
              const badge = getEstadoBadge(emp, justif);
              const puedeJustificar = !justif && (emp.estado === "FALTA" || emp.estado === "TARDANZA");

              return (
                <div
                  key={emp.id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 hover:border-slate-200 transition text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-[#1D4ED8] font-bold text-[11px] flex items-center justify-center shrink-0">
                      {emp.iniciales || "EM"}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{emp.nombre}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {emp.cargo || "Colaborador"} · {emp.departamento} · {emp.hora_entrada !== "Sin registro" ? `Entrada ${emp.hora_entrada}` : emp.turno}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    {puedeJustificar && (
                      <button
                        type="button"
                        onClick={() => manejarJustificarRapido(emp)}
                        disabled={cargandoId === emp.id}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[10px] font-bold text-slate-700 transition cursor-pointer disabled:opacity-50"
                      >
                        {cargandoId === emp.id ? "..." : "Justificar"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 flex justify-end text-xs">
          <Link href="/reportes" className="font-bold text-[#1D4ED8] hover:text-blue-800 transition">
            Abrir Reportes y Exportación →
          </Link>
        </div>
      </div>
    );
  }

  return null;
}
