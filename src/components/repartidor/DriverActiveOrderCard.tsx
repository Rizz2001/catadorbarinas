'use client';

import { ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { formatUsd, formatVes } from '@/lib/currency';
import type { DriverCoordsSnapshot } from '@/hooks/useDriverLocationTracker';
import type { PedidoConDetalles } from '@/types/supabase';
import { DriverDeliveryCheckboxes } from './DriverDeliveryCheckboxes';
import { DriverGpsStatusCard } from './DriverGpsStatusCard';

interface DriverActiveOrderCardProps {
  order: PedidoConDetalles | null;
  busyOrderId: string | null;
  isTracking: boolean;
  trackingPaused: boolean;
  wakeLockActive: boolean;
  wakeLockSupported: boolean;
  lastCoords: DriverCoordsSnapshot | null;
  gpsError: string | null;
  onToggleTrackingPause: () => void;
  onForcePing: () => void;
  onMarkStatus: (orderId: string, nextStatus: 'en_camino' | 'entregado') => Promise<void>;
}

export function DriverActiveOrderCard({
  order,
  busyOrderId,
  isTracking,
  trackingPaused,
  wakeLockActive,
  wakeLockSupported,
  lastCoords,
  gpsError,
  onToggleTrackingPause,
  onForcePing,
  onMarkStatus,
}: DriverActiveOrderCardProps) {
  if (!order) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
        <p className="text-sm font-black text-slate-900">No tienes un pedido activo en este momento</p>
        <p className="text-xs text-slate-500">
          Revisa la pestaña &ldquo;Disponibles&rdquo; para agarrar un pedido o espera a que administración te asigne uno.
        </p>
      </div>
    );
  }

  const isEnCamino = order.estado_pedido === 'en_camino';
  const isEntregado = order.estado_pedido === 'entregado';
  const isBusy = busyOrderId === order.id;

  const cleanPhone = (order.cliente_telefono || '').replace(/\D/g, '');
  const telHref = cleanPhone ? `tel:${cleanPhone}` : null;
  const waHref = cleanPhone.length >= 10 ? `https://wa.me/58${cleanPhone.slice(-10)}` : null;
  const routeUrl =
    order.latitud_entrega && order.longitud_entrega
      ? `https://www.google.com/maps/dir/?api=1&destination=${order.latitud_entrega},${order.longitud_entrega}`
      : null;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-black text-[#00227B]">
              Pedido en Curso
            </span>
            <h2 className="text-lg font-black text-slate-900 mt-1 tabular-nums">
              #{order.numero_orden}
            </h2>
            <p className="text-sm font-bold text-slate-800">{order.cliente_nombre}</p>
          </div>
          <div className="text-right tabular-nums">
            <span className="text-lg font-black text-[#0F172A] block">
              {formatUsd(order.total_usd)}
            </span>
            <span className="text-xs font-bold text-slate-500 block">
              {formatVes(order.total_ves)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {telHref && (
            <a
              href={telHref}
              className="min-h-[44px] rounded-xl border border-slate-200 bg-[#F7F8FA] hover:bg-slate-100 text-slate-800 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="h-4 w-4 text-[#0016C2]" strokeWidth={1.8} />
              <span>Llamar Cliente</span>
            </a>
          )}
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
              <span>WhatsApp</span>
            </a>
          )}
        </div>

        {order.pago?.metodo_pago === 'efectivo_usd' && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 font-bold tabular-nums">
            Cobro en Efectivo USD: Total {formatUsd(order.total_usd)}
            {order.pago.billete_pago_usd ? ` · Paga con $${order.pago.billete_pago_usd}` : ''}
            {order.pago.vuelto_calculado_usd ? ` · Llevar vuelto: $${order.pago.vuelto_calculado_usd}` : ''}
          </div>
        )}

        <div className="rounded-xl bg-[#F7F8FA] border border-slate-200 p-3 space-y-2.5">
          <div className="flex items-start gap-2 text-xs text-slate-800">
            <MapPin className="h-4 w-4 text-[#E07A1F] shrink-0 mt-0.5" strokeWidth={1.8} />
            <div className="space-y-0.5">
              <p className="font-bold">{order.direccion_entrega || 'Dirección GPS en Barinas'}</p>
              {order.notas && (
                <p className="text-[11px] text-amber-800 font-semibold">Nota: {order.notas}</p>
              )}
            </div>
          </div>
          {routeUrl && (
            <a
              href={routeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-[#001754] text-white text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="h-4 w-4 text-[#EB9C53]" strokeWidth={1.8} />
              <span>Abrir Ruta en Google Maps ({order.distancia_km ?? 'GPS'} km)</span>
            </a>
          )}
        </div>
      </section>

      <DriverDeliveryCheckboxes
        orderNumber={order.numero_orden}
        isEnCamino={isEnCamino}
        isEntregado={isEntregado}
        isBusy={isBusy}
        onMarkStatus={(nextStatus) => onMarkStatus(order.id, nextStatus)}
      />

      <DriverGpsStatusCard
        isEnCamino={isEnCamino}
        isTracking={isTracking}
        trackingPaused={trackingPaused}
        wakeLockActive={wakeLockActive}
        wakeLockSupported={wakeLockSupported}
        lastCoords={lastCoords}
        gpsError={gpsError}
        onToggleTrackingPause={onToggleTrackingPause}
        onForcePing={onForcePing}
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
          Artículos del Pedido ({order.items.length})
        </h3>
        <div className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="py-2 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">{item.nombre_articulo}</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  {item.modalidad_compra === 'caja' ? 'Caja cerrada' : 'Unidad'} · SKU{' '}
                  {item.cod_articulo_foxdata}
                </p>
              </div>
              <span className="font-black text-slate-900 tabular-nums shrink-0">
                {item.cantidad}x
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
