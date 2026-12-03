"use client";

import React from "react";

interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export default function ModalDialog({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
}: ModalDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 animate-backdrop-in">
      <div
        className={`bg-white rounded-2xl ${maxWidthClass} w-full p-4 sm:p-6 shadow-2xl border border-slate-100 max-h-[90dvh] overflow-y-auto animate-scale-in`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-3">
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 text-base leading-tight">{title}</h3>
            {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="text-slate-400 hover:text-slate-600 font-bold p-1.5 rounded-lg text-sm cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
