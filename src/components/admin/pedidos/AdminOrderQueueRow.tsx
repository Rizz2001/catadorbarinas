'use client';

import { Bike, Clock, MapPin, MessageSquare } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { EstadoPedido, MetodoPago, PedidoConDetalles } from '@/types';
import { formatUsd } from '@/lib/currency';
import { cn } from '@/lib/utils';

const PAYMENT_SHORT_LABEL: Record<MetodoPago, string> = {
  pago_movil: 'Pago Móvil',
  zelle: 'Zelle',
  efectivo_usd: 'Efectivo $',
  transferencia_bancaria: 'Transferencia',
  punto_venta: 'Punto',
};

const URGENCY_BORDER: Record<EstadoPedido, string> = {
  recibido: 'border-l-amber-500',
  preparando: 'border-l-sky-500',
  en_camino: 'border-l-[#00227B]',
  entregado: 'border-l-emerald-500',
  cancelado: 'border-l-rose-400',
};

const STATUS_BADGE_MAP: Record<EstadoPedido, { variant: 'warning' | 'info' | 'blue' | 'success' | 'error'; label: string }> = {
  recibido: { variant: 'warning', label: 'Recibido' },
  preparando: { variant: 'info', label: 'Bodegón' },
  en_camino: { variant: 'blue', label: 'En Ruta' },
  entregado: { variant: 'success', label: 'Entregado' },
  cancelado: { variant: 'error', label: 'Cancelado' },
};

interface AdminOrderQueueRowProps {
  order: PedidoConDetalles;
  isSelected: boolean;
  nowMs: number;
  onSelect: (order: PedidoConDetalles) => void;
}

export function AdminOrderQueueRow({ order, isSelected, nowMs, onSelect }: AdminOrderQueueRowProps) {
  const hasUnread = (order.mensajes_no_leidos || 0) > 0;
  const paymentLabel = order.pago?.metodo_pago ? PAYMENT_SHORT_LABEL[order.pago.metodo_pago] : null;
  const cfg = STATUS_BADGE_MAP[order.estado_pedido];

  const diffMins = Math.floor((nowMs - new Date(order.created_at).getTime()) / 60000);
  const timeAgo = diffMins < 1 ? 'Ahora' : diffMins < 60 ? `${diffMins}m` : `${Math.floor(diffMins / 60)}h`;

  return (
    <div
      onClick={() => onSelect(order)}
      className={cn(
        'p-3.5 transition-colors cursor-pointer border-l-[3px] relative space-y-1.5',
        URGENCY_BORDER[order.estado_pedido] || 'border-l-slate-300',
        isSelected ? 'bg-amber-50/80' : 'hover:bg-slate-50/80'
      )}
    >
      <div className="flex items-center justify-between gap-2 tabular-nums">
        <span className="font-bold text-sm text-slate-900">#{order.numero_orden}</span>
        <div className="flex items-center gap-1.5">
          {hasUnread && (
            <span className="flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
              <MessageSquare className="h-3 w-3" strokeWidth={1.75} />
              <span>{order.mensajes_no_leidos}</span>
            </span>
          )}
          {cfg ? <Badge variant={cfg.variant} label={cfg.label} /> : <Badge variant="neutral" label={order.estado_pedido} />}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800 truncate text-[13px]">{order.cliente_nombre}</span>
        <span className="font-bold text-catador-blue tabular-nums text-sm shrink-0">
          {formatUsd(order.total_usd)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-0.5 tabular-nums">
        <span className="flex items-center gap-1.5 flex-wrap">
          <Clock className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.6} />
          <span>{timeAgo}</span>
          {order.estado_pago === 'pendiente' && order.estado_pedido !== 'cancelado' && (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
              Pago por validar
            </span>
          )}
          {order.repartidor_id && order.estado_pedido !== 'entregado' && order.estado_pedido !== 'cancelado' && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-bold text-[#00227B]">
              <Bike className="h-3 w-3" />
              {order.repartidor?.nombre?.split(' ')[0] || 'Piloto'}
            </span>
          )}
          {!order.repartidor_id && order.requiere_piloto && order.estado_pedido !== 'cancelado' && (
            <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-[#B6683E]">
              Buscando piloto
            </span>
          )}
        </span>

        <div className="flex items-center gap-1.5 min-w-0">
          {paymentLabel && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 truncate">
              {paymentLabel}
            </span>
          )}
          <span className="flex items-center gap-1 font-semibold text-slate-700 shrink-0">
            <MapPin className="h-3.5 w-3.5 text-amber-600" strokeWidth={1.6} />
            {order.tipo_entrega === 'delivery' ? 'Delivery' : 'Retiro'}
          </span>
        </div>
      </div>
    </div>
  );
}
