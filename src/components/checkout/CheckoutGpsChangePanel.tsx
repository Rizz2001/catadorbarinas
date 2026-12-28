'use client';

import { useState } from 'react';
import { Check, ExternalLink, MapPin, RotateCcw, X } from 'lucide-react';
import { parseGpsCoordinatesInput } from '@/lib/delivery';

interface CheckoutGpsChangePanelProps {
  hasGps: boolean;
  onApplyManualGps: (lat: number, lng: number) => void;
  onClearGps: () => void;
  onClose: () => void;
}

/**
 * Panel inline para cambiar o volver a colocar otra dirección GPS
 * pegando coordenadas o un enlace de Google Maps sin perder el flujo del checkout.
 */
export function CheckoutGpsChangePanel({
  hasGps,
  onApplyManualGps,
  onClearGps,
  onClose,
}: CheckoutGpsChangePanelProps) {
  const [rawInput, setRawInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleApply = () => {
    const parsed = parseGpsCoordinatesInput(rawInput);
    if ('error' in parsed) {
      setInputError(parsed.error);
      return;
    }
    setInputError(null);
    onApplyManualGps(parsed.lat, parsed.lng);
    setRawInput('');
    onClose();
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 text-xs shadow-2xs animate-in fade-in duration-150">
      <div className="flex items-center justify-between gap-2">
        <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-catador-blue shrink-0" strokeWidth={1.75} />
          <span>Colocar otra dirección GPS</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar selector de dirección GPS"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="text-[11px] text-slate-600 leading-relaxed">
        Pega un enlace de Google Maps o las coordenadas exactas del nuevo destino en Barinas (ej:{' '}
        <span className="font-mono font-semibold text-slate-800">8.6135, -70.2412</span>).
      </p>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            if (inputError) setInputError(null);
          }}
          placeholder="Pega enlace de Google Maps o lat, lng..."
          className="flex-1 min-w-0 min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base md:text-xs font-mono text-slate-900 focus:outline-none focus:border-catador-blue focus:bg-white"
        />
        <button
          type="button"
          onClick={handleApply}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-catador-blue hover:bg-catador-blue-dark text-white font-bold text-xs cursor-pointer shrink-0 transition-colors"
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Aplicar GPS</span>
        </button>
      </div>

      {inputError && (
        <p className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
          {inputError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <a
          href="https://www.google.com/maps/@8.6226,-70.2075,14z"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-bold text-catador-blue hover:underline"
        >
          <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
          <span>Buscar pin en Google Maps</span>
        </a>

        {hasGps && (
          <button
            type="button"
            onClick={() => {
              onClearGps();
              setRawInput('');
              setInputError(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
            <span>Borrar pin actual y elegir otro</span>
          </button>
        )}
      </div>
    </div>
  );
}
