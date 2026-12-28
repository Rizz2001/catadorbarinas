'use client';

import { useState } from 'react';
import { AlertCircle, Bike, CheckCircle2, ChevronDown, ExternalLink, Loader2, MapPin, Navigation, RotateCcw, Truck } from 'lucide-react';
import { DeliveryQuoteResult } from '@/types';
import { formatUsd, formatVes } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { CheckoutGpsChangePanel } from './CheckoutGpsChangePanel';

interface CheckoutDeliveryQuoteCardProps {
  deliveryQuote: DeliveryQuoteResult;
  bcvRate: number;
  hasGps: boolean;
  latitud?: number | null;
  longitud?: number | null;
  locatingGps: boolean;
  gpsStatus: string | null;
  gpsError?: string | null;
  onDetectGps: () => void;
  onApplyManualGps: (lat: number, lng: number) => void;
  onClearGps: () => void;
}

/**
 * Muestra la captura obligatoria de ubicación GPS, permite cambiar a otra dirección GPS
 * manualmente o volver a detectar, y calcula la tarifa exacta desde el Bodegón.
 */
export function CheckoutDeliveryQuoteCard({
  deliveryQuote,
  bcvRate,
  hasGps,
  latitud,
  longitud,
  locatingGps,
  gpsStatus,
  gpsError = null,
  onDetectGps,
  onApplyManualGps,
  onClearGps,
}: CheckoutDeliveryQuoteCardProps) {
  const [showChangePanel, setShowChangePanel] = useState(false);

  return (
    <div
      className={cn(
        'rounded-xl border p-4 space-y-3 transition-colors',
        hasGps ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-200 bg-amber-50/50'
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {deliveryQuote.transportType === 'vehiculo_carga' ? (
            <Truck className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" strokeWidth={1.6} />
          ) : (
            <Bike className="h-5 w-5 text-catador-blue shrink-0 mt-0.5" strokeWidth={1.6} />
          )}

          <div className="min-w-0 tabular-nums">
            <span className="text-xs font-semibold text-slate-700 block">
              {hasGps ? 'Tarifa de Delivery por GPS' : 'Ubicación GPS Obligatoria'}
            </span>
            {hasGps ? (
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span
                  className={cn(
                    'text-base font-black leading-tight',
                    deliveryQuote.shippingUsd === 0 ? 'text-emerald-600' : 'text-slate-900'
                  )}
                >
                  {deliveryQuote.shippingUsd === 0 ? 'Gratis' : formatUsd(deliveryQuote.shippingUsd)}
                </span>
                {deliveryQuote.shippingUsd > 0 && (
                  <span className="text-xs text-slate-500">
                    ({formatVes(deliveryQuote.shippingUsd * bcvRate)})
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Comparte tu ubicación actual por GPS o pega otro enlace/coordenadas para calcular el envío exacto.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onDetectGps}
            disabled={locatingGps}
            className={cn(
              'inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-full font-bold text-xs transition-colors cursor-pointer shrink-0',
              hasGps
                ? 'border border-slate-200 bg-white hover:bg-slate-50 text-catador-blue'
                : 'bg-catador-blue hover:bg-catador-blue-dark text-white shadow-xs'
            )}
          >
            {locatingGps ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
            ) : (
              <Navigation className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{locatingGps ? 'Ubicando GPS...' : hasGps ? 'Actualizar GPS' : 'Compartir Ubicación GPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowChangePanel((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors cursor-pointer shrink-0"
          >
            <MapPin className="h-3.5 w-3.5 text-catador-blue" strokeWidth={1.75} />
            <span>{hasGps ? 'Cambiar dirección GPS' : 'Pegar otra ubicación'}</span>
          </button>
        </div>
      </div>

      {hasGps && latitud && longitud && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white border border-emerald-200/80 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 tabular-nums">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>{gpsStatus || `Pin GPS confirmado (${latitud}, ${longitud})`}</span>
          </span>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`https://maps.google.com/?q=${latitud},${longitud}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-catador-blue hover:underline"
            >
              <span>Verificar en Google Maps</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </a>
            <button
              type="button"
              onClick={() => {
                onClearGps();
                setShowChangePanel(true);
              }}
              className="inline-flex items-center gap-1 font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              <span>Cambiar</span>
            </button>
          </div>
        </div>
      )}

      {showChangePanel && (
        <CheckoutGpsChangePanel
          hasGps={hasGps}
          onApplyManualGps={onApplyManualGps}
          onClearGps={onClearGps}
          onClose={() => setShowChangePanel(false)}
        />
      )}

      {gpsError && (
        <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 font-medium">
          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" strokeWidth={1.75} />
          <span>{gpsError}</span>
        </div>
      )}

      <details className="group">
        <summary className="list-none inline-flex items-center gap-1 text-xs font-semibold text-catador-blue hover:underline cursor-pointer select-none">
          <span>Ver detalles de tarifa por distancia</span>
          <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" strokeWidth={1.5} />
        </summary>
        <div className="mt-2.5 pt-2.5 border-t border-gray-200/70 space-y-2 text-[11px] text-slate-500 tabular-nums">
          {hasGps ? (
            <p>
              {deliveryQuote.tierName || deliveryQuote.reasonText} · Distancia:{' '}
              <strong className="text-slate-700">{deliveryQuote.distanceKm} km</strong> · Carga:{' '}
              <strong className="text-slate-700">{deliveryQuote.totalUnitsEquivalent} und</strong>
            </p>
          ) : (
            <p>Las tarifas se calculan automáticamente según los km exactos desde el Bodegón hasta tu pin GPS.</p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
            <span className="p-1.5 rounded-lg bg-white border border-gray-100">0–3 km: <strong>$1.50</strong></span>
            <span className="p-1.5 rounded-lg bg-white border border-gray-100">3–6 km: <strong>$2.50</strong></span>
            <span className="p-1.5 rounded-lg bg-white border border-gray-100">6–9 km: <strong>$3.50</strong></span>
            <span className="p-1.5 rounded-lg bg-white border border-gray-100">9–12 km: <strong>$4.50</strong></span>
          </div>
          <p className="text-[10px] text-slate-400">
            20+ km: $0.45/km. Pedidos de alto volumen se despachan en vehículo de carga.
          </p>
        </div>
      </details>
    </div>
  );
}
