'use client';

import { CheckCircle2, MapPin } from 'lucide-react';
import { formatUsd } from '@/lib/currency';
import type { PedidoConDetalles } from '@/types/supabase';

export function DriverHistoryList({ orders }: { orders: PedidoConDetalles[] }) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
        <p className="text-sm font-black text-slate-900">Aún no tienes entregas completadas</p>
        <p className="text-xs text-slate-500">
          Tus pedidos marcados como entregados aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {orders.map((order) => (
        <div
          key={order.id}
          className="rounded-2xl border border-slate-200 bg-white p-3.5 flex items-center justify-between gap-3"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" strokeWidth={2} />
              <span className="text-sm font-black text-slate-900 tabular-nums">
                #{order.numero_orden}
              </span>
              <span className="text-xs font-semibold text-slate-600 truncate">
                · {order.cliente_nombre}
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{order.direccion_entrega || 'Barinas'}</span>
            </p>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <span className="text-xs font-black text-emerald-700 block">
              {formatUsd(order.delivery_usd)} envío
            </span>
            <span className="text-[11px] text-slate-400 block">
              {new Date(order.entregado_at || order.updated_at).toLocaleDateString('es-VE')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
