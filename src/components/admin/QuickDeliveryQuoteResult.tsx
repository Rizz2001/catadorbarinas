'use client';

import { Bike, Truck } from 'lucide-react';
import { DeliveryTierInfo } from '@/lib/delivery';
import { formatUsd, formatVes } from '@/lib/currency';

interface QuickDeliveryQuoteResultProps {
  needsGpsInput: boolean;
  distanceKm: number;
  quote: {
    tierInfo: DeliveryTierInfo;
    heavySurcharge: number;
    totalUsd: number;
    totalVes: number;
    transportType: 'motorizado' | 'vehiculo_carga';
  };
  isHeavyLoad: boolean;
  boxCount: number;
  recargoVehiculoUsd: number;
  onSelectTransport: (heavy: boolean) => void;
  onBoxCountChange: (count: number) => void;
}

export function QuickDeliveryQuoteResult({
  needsGpsInput,
  distanceKm,
  quote,
  isHeavyLoad,
  boxCount,
  recargoVehiculoUsd,
  onSelectTransport,
  onBoxCountChange,
}: QuickDeliveryQuoteResultProps) {
  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
        <span className="block font-black text-slate-800 text-xs">
          ¿Lleva mucha cantidad o cajas cerradas?
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectTransport(false)}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
              !isHeavyLoad
                ? 'border-catador-blue bg-white text-catador-blue ring-2 ring-catador-blue/20'
                : 'border-slate-200 bg-white/60 text-slate-600'
            }`}
          >
            <Bike className="h-4 w-4 shrink-0 text-catador-blue" strokeWidth={1.5} />
            <div>
              <span className="font-extrabold block text-xs">Motorizado Express</span>
              <span className="text-[10px] text-slate-500 block">Hasta 2 cajas o 24 botellas</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTransport(true)}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
              isHeavyLoad
                ? 'border-amber-500 bg-amber-50/80 text-amber-950 ring-2 ring-amber-500/20'
                : 'border-slate-200 bg-white/60 text-slate-600'
            }`}
          >
            <Truck className="h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.5} />
            <div>
              <span className="font-extrabold block text-xs">
                Vehículo de Carga (+${recargoVehiculoUsd})
              </span>
              <span className="text-[10px] text-slate-500 block">3+ cajas o carga pesada</span>
            </div>
          </button>
        </div>

        {isHeavyLoad && (
          <div className="pt-1 flex items-center gap-2">
            <label className="text-[11px] font-bold text-slate-700 shrink-0">
              Cantidad de Cajas aproximadas:
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={boxCount || 3}
              onChange={(e) => onBoxCountChange(parseInt(e.target.value, 10) || 1)}
              className="w-20 rounded-lg border border-slate-200 p-1 text-center font-black text-xs bg-white"
            />
          </div>
        )}
      </div>

      {needsGpsInput ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center space-y-1">
          <p className="text-xs font-extrabold text-slate-800">
            Ingresa las coordenadas GPS del cliente
          </p>
          <p className="text-[11px] text-slate-500">
            Puedes pegar directamente &quot;latitud, longitud&quot; desde Google Maps o WhatsApp en el campo Latitud.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-catador-blue/20 bg-linear-to-br from-blue-50/60 to-white p-4 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-catador-blue block">
                {quote.tierInfo.tierBadge} •{' '}
                {quote.transportType === 'vehiculo_carga' ? 'Vehículo de Carga' : 'Motorizado'}
              </span>
              <span className="text-sm font-extrabold text-slate-900">
                {quote.tierInfo.tierName}
              </span>
              <span className="text-[11px] text-slate-500 block mt-0.5">
                Distancia: <strong>{distanceKm} km</strong> desde sede El Catador
              </span>
            </div>
            <div className="text-right tabular-nums shrink-0">
              <span className="text-xl font-black text-catador-blue block">
                {formatUsd(quote.totalUsd)}
              </span>
              <span className="text-xs font-bold text-slate-600 block">
                {formatVes(quote.totalVes)}
              </span>
            </div>
          </div>

          {quote.heavySurcharge > 0 && (
            <p className="text-[10px] text-amber-800 bg-amber-50 rounded-lg p-1.5 border border-amber-200 font-medium">
              Incluye tarifa base ${quote.tierInfo.baseDeliveryUsd.toFixed(2)} + Recargo de vehículo de carga $
              {quote.heavySurcharge.toFixed(2)} por volumen.
            </p>
          )}
        </div>
      )}
    </>
  );
}
