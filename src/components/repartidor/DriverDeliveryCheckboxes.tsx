'use client';

import { useState } from 'react';
import { CheckSquare, Loader2, Square } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DriverDeliveryCheckboxesProps {
  orderNumber: string;
  isEnCamino: boolean;
  isEntregado: boolean;
  isBusy: boolean;
  onMarkStatus: (nextStatus: 'en_camino' | 'entregado') => Promise<void>;
}

export function DriverDeliveryCheckboxes({
  orderNumber,
  isEnCamino,
  isEntregado,
  isBusy,
  onMarkStatus,
}: DriverDeliveryCheckboxesProps) {
  const [confirmingDelivery, setConfirmingDelivery] = useState(false);

  const handleEnCaminoToggle = async () => {
    if (isEnCamino || isEntregado || isBusy) return;
    await onMarkStatus('en_camino');
  };

  const handleConfirmDelivered = async () => {
    if (!isEnCamino || isBusy) return;
    await onMarkStatus('entregado');
    setConfirmingDelivery(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
          Casillas de Entrega
        </h3>
        {isBusy && <Loader2 className="h-4 w-4 animate-spin text-[#0016C2]" />}
      </div>

      <button
        type="button"
        role="checkbox"
        aria-checked={isEnCamino || isEntregado}
        disabled={isEnCamino || isEntregado || isBusy}
        onClick={handleEnCaminoToggle}
        className={cn(
          'w-full min-h-[54px] rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left transition-all cursor-pointer disabled:cursor-default',
          isEnCamino || isEntregado
            ? 'border-amber-300 bg-amber-50 text-amber-950'
            : 'border-slate-300 bg-white hover:border-[#0016C2] hover:bg-blue-50/40 text-slate-900'
        )}
      >
        <div className="flex items-center gap-3">
          {isEnCamino || isEntregado ? (
            <CheckSquare className="h-6 w-6 text-[#E07A1F] shrink-0" strokeWidth={2.2} />
          ) : (
            <Square className="h-6 w-6 text-[#0016C2] shrink-0" strokeWidth={2} />
          )}
          <div>
            <span className="text-sm font-black block">1. En camino</span>
            <span className="text-xs text-slate-600 block">
              {isEnCamino
                ? 'Marcado · GPS compartiendo tu ubicación en vivo'
                : 'Toca al salir del bodegón para activar tu GPS en vivo'}
            </span>
          </div>
        </div>
      </button>

      {!confirmingDelivery ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={isEntregado}
          disabled={!isEnCamino || isEntregado || isBusy}
          onClick={() => setConfirmingDelivery(true)}
          className={cn(
            'w-full min-h-[54px] rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left transition-all',
            !isEnCamino
              ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
              : 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 text-slate-900 cursor-pointer'
          )}
        >
          <div className="flex items-center gap-3">
            {isEntregado ? (
              <CheckSquare className="h-6 w-6 text-emerald-600 shrink-0" strokeWidth={2.2} />
            ) : (
              <Square
                className={cn(
                  'h-6 w-6 shrink-0',
                  isEnCamino ? 'text-emerald-600' : 'text-slate-300'
                )}
                strokeWidth={2}
              />
            )}
            <div>
              <span className="text-sm font-black block">2. Entregado</span>
              <span className="text-xs text-slate-600 block">
                {isEnCamino
                  ? 'Toca cuando entregues el pedido al cliente'
                  : 'Disponible después de marcar "En camino"'}
              </span>
            </div>
          </div>
        </button>
      ) : (
        <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-3.5 space-y-2.5">
          <p className="text-xs font-extrabold text-emerald-950">
            ¿Confirmas que ya entregaste el pedido #{orderNumber} al cliente?
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setConfirmingDelivery(false)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={handleConfirmDelivered}
              className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
            >
              {isBusy ? 'Guardando...' : 'Sí, Entregado'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
