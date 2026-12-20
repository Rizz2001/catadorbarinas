'use client';

import type { ReactNode } from 'react';
import { Bike, CheckCheck, PackageCheck } from 'lucide-react';
import { EstadoPedido, PedidoConDetalles } from '@/types';
import { cn } from '@/lib/utils';

interface AdminOrderStatusStepperProps {
  order: PedidoConDetalles;
  isUpdating: boolean;
  onUpdateStatus: (estadoPedido: EstadoPedido) => Promise<void>;
}

interface DispatchStepConfig {
  key: EstadoPedido;
  stepNum: number;
  label: string;
  icon: ReactNode;
  activeClass: string;
}

const DISPATCH_STEPS: DispatchStepConfig[] = [
  {
    key: 'preparando',
    stepNum: 1,
    label: 'Bodegón',
    icon: <PackageCheck className="h-4 w-4 shrink-0" strokeWidth={1.6} />,
    activeClass: 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs',
  },
  {
    key: 'en_camino',
    stepNum: 2,
    label: 'En Ruta',
    icon: <Bike className="h-4 w-4 shrink-0" strokeWidth={1.6} />,
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-xs',
  },
  {
    key: 'entregado',
    stepNum: 3,
    label: 'Entregado',
    icon: <CheckCheck className="h-4 w-4 shrink-0" strokeWidth={1.6} />,
    activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
  },
];

const ORDER_RANK: Record<EstadoPedido, number> = {
  recibido: 0,
  preparando: 1,
  en_camino: 2,
  entregado: 3,
  cancelado: -1,
};

/**
 * Stepper logístico secuencial de 3 pasos (Bodegón → En Ruta → Entregado).
 * La verificación financiera vive directamente en la tarjeta de comprobante de pago.
 */
export function AdminOrderStatusStepper({
  order,
  isUpdating,
  onUpdateStatus,
}: AdminOrderStatusStepperProps) {
  const currentRank = ORDER_RANK[order.estado_pedido] ?? 0;

  return (
    <div className="space-y-2 pt-2.5 border-t border-slate-200/80 min-w-0">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
        Progreso de Despacho
      </span>

      <div className="grid grid-cols-3 gap-2">
        {DISPATCH_STEPS.map((step) => {
          const isActive = order.estado_pedido === step.key;
          const isCompleted = currentRank > step.stepNum;

          return (
            <button
              key={step.key}
              type="button"
              disabled={isUpdating}
              aria-pressed={isActive}
              onClick={() => onUpdateStatus(step.key)}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border min-h-[40px] px-2.5 py-2 font-bold text-xs whitespace-nowrap transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                isActive
                  ? step.activeClass
                  : isCompleted
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              )}
            >
              {step.icon}
              <span>{step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
