'use client';

import { Bike, Clock, Loader2, MapPin, Package, Truck } from 'lucide-react';
import { formatUsd, formatVes } from '@/lib/currency';
import type { PedidoConDetalles } from '@/types/supabase';

interface DriverAvailableOrdersListProps {
  orders: PedidoConDetalles[];
  hasActiveOrder: boolean;
  busyOrderId: string | null;
  onClaimOrder: (orderId: string) => void;
}

export function DriverAvailableOrdersList({
  orders,
  hasActiveOrder,
  busyOrderId,
  onClaimOrder,
}: DriverAvailableOrdersListProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
        <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
          <Package className="h-6 w-6" strokeWidth={1.5} />
        </div>
        <h3 className="text-sm font-black text-slate-900">No hay pedidos esperando piloto</h3>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Cuando administración pulse &ldquo;Solicitar Piloto&rdquo; en un pedido delivery, aparecerá aquí al instante.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {hasActiveOrder && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-bold text-amber-900">
          Ya tienes un pedido en curso. Marca tu entrega actual como &ldquo;Entregado&rdquo; para poder agarrar otro pedido.
        </div>
      )}

      {orders.map((order) => {
        const isBusy = busyOrderId === order.id;
        const isTruck = order.tipo_transporte === 'vehiculo_carga';
        const isCash = order.pago?.metodo_pago === 'efectivo_usd';

        return (
          <article
            key={order.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-base font-black text-slate-900 tabular-nums">
                    #{order.numero_orden}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#00227B]">
                    {isTruck ? (
                      <Truck className="h-3.5 w-3.5 text-[#E07A1F]" strokeWidth={1.8} />
                    ) : (
                      <Bike className="h-3.5 w-3.5" strokeWidth={1.8} />
                    )}
                    <span>{isTruck ? 'Vehículo Carga' : 'Motorizado'}</span>
                  </span>
                  {order.distancia_km ? (
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-extrabold text-[#B6683E] tabular-nums">
                      {order.distancia_km} km
                    </span>
                  ) : null}
                </div>
                <p className="text-xs font-bold text-slate-800 mt-1 truncate">
                  Cliente: {order.cliente_nombre}
                </p>
              </div>

              <div className="text-right shrink-0 tabular-nums">
                <span className="text-sm font-black text-[#0F172A] block">
                  {formatUsd(order.total_usd)}
                </span>
                <span className="text-[11px] font-bold text-slate-500 block">
                  Delivery: {formatUsd(order.delivery_usd)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#F7F8FA] border border-slate-200/80 p-3 space-y-1.5 text-xs">
              <div className="flex items-start gap-2 text-slate-700">
                <MapPin className="h-4 w-4 text-[#E07A1F] shrink-0 mt-0.5" strokeWidth={1.8} />
                <span className="font-medium leading-snug">
                  {order.direccion_entrega || order.zona_barinas || 'Ubicación GPS en Barinas'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {new Date(order.created_at).toLocaleTimeString('es-VE', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <span className="font-bold text-slate-700">
                  {order.items.length} art. ·{' '}
                  {isCash
                    ? `Cobrar Efectivo (${formatUsd(order.total_usd)})`
                    : `Pago: ${order.estado_pago === 'verificado' ? 'Verificado' : 'Por validar'} (${formatVes(order.total_ves)})`}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={hasActiveOrder || isBusy}
              onClick={() => onClaimOrder(order.id)}
              className="w-full min-h-[46px] rounded-full bg-[#0016C2] hover:bg-[#001754] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  <span>Asignando pedido...</span>
                </>
              ) : (
                <>
                  <Bike className="h-4 w-4" strokeWidth={2} />
                  <span>Agarrar Pedido para Llevarlo</span>
                </>
              )}
            </button>
          </article>
        );
      })}
    </div>
  );
}
