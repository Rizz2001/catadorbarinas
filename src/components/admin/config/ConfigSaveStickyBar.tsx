'use client';

import { RotateCcw, Save } from 'lucide-react';

interface ConfigSaveStickyBarProps {
  visible: boolean;
  saving: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

export function ConfigSaveStickyBar({
  visible,
  saving,
  onDiscard,
  onSave,
}: ConfigSaveStickyBarProps) {
  if (!visible) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-6 z-40 md:w-auto max-w-xl mx-auto">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0F172A] text-white px-4 py-3 shadow-2xl border border-white/10">
        <span className="text-xs sm:text-[13px] font-medium text-slate-200">
          Tienes cambios sin guardar
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDiscard}
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 min-h-[36px] text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Descartar</span>
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-1.5 min-h-[36px] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{saving ? 'Guardando...' : 'Guardar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
