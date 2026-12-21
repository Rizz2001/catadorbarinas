'use client';

import Image from 'next/image';
import { ExternalLink, MapPin, Truck } from 'lucide-react';
import { PedidoConDetalles } from '@/types';
import { formatUsd } from '@/lib/currency';
import { getDeliveryTierInfo } from '@/lib/delivery';
import { IMAGE_FALLBACKS } from '@/constants/config';

export function AdminOrderItemsLogistics({ order }: { order: PedidoConDetalles }) {
  const orderItems = Array.isArray(order.items) ? order.items : [];
  const mapsUrl =
    order.latitud_entrega && order.longitud_entrega
      ? `https://maps.google.com/?q=${order.latitud_entrega},${order.longitud_entrega}`
      : null;
  const deliveryTitle =
    order.tipo_entrega === 'pickup'
      ? 'Retiro en Bodegón (Pick-Up)'
      : order.tipo_transporte === 'vehiculo_carga'
      ? 'Delivery en Vehículo de Carga'
      : 'Delivery en Motorizado';

  return (
    <>
      <div className="space-y-2">
        <span className="font-extrabold text-slate-900 text-xs block">
          Artículos para Facturación en Caja ({orderItems.length})
        </span>
        <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden bg-white">
          {orderItems.map((it) => (
            <div key={it.id} className="p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-11 w-11 rounded-lg bg-slate-50 border shrink-0 overflow-hidden">
                  <Image
                    src={it.imagen_url || IMAGE_FALLBACKS.product}
                    alt=""
                    fill
                    unoptimized={Boolean(it.imagen_url?.includes('supabase.co'))}
                    sizes="44px"
                    className="object-contain p-0.5"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold text-slate-900 truncate text-xs sm:text-sm">{it.nombre_articulo}</p>
                  <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                    SKU: <strong className="text-[#00227B]">{it.cod_articulo_foxdata}</strong>
                    {it.unidades_totales_descontadas ? ` • Descuenta ${it.unidades_totales_descontadas} und` : ''}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <span className="font-black text-slate-900 text-sm block">{it.cantidad}x</span>
                <span className="text-slate-600 font-bold block text-xs">{formatUsd(it.subtotal_usd)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="flex items-center gap-2 font-extrabold text-slate-900 text-xs sm:text-sm">
            {order.tipo_transporte === 'vehiculo_carga' ? (
              <Truck className="h-4 w-4 text-amber-500 shrink-0" strokeWidth={1.6} />
            ) : (
              <MapPin className="h-4 w-4 text-[#0F172A] shrink-0" strokeWidth={1.6} />
            )}
            <span>{deliveryTitle}</span>
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {order.distancia_km ? (
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-100 text-[#0F172A] font-black uppercase tracking-wider">
                {getDeliveryTierInfo(order.distancia_km).tierBadge}
              </span>
            ) : null}
            <span className="text-xs px-2.5 py-0.5 rounded-md bg-white border border-slate-200 font-bold text-slate-700">
              {order.zona_barinas || 'Barinas'}{order.distancia_km ? ` • ${order.distancia_km} km` : ''}
            </span>
          </div>
        </div>

        {order.direccion_entrega && (
          <p className="text-slate-800 text-xs bg-white p-2.5 rounded-lg border border-slate-200/80 font-medium">
            {order.direccion_entrega}
          </p>
        )}
        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#00227B] font-extrabold text-xs border border-blue-200 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
            <span>Abrir Ubicación en Google Maps (GPS)</span>
          </a>
        )}
        {order.notas && (
          <div className="text-xs text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
            <strong>Nota del Cliente:</strong> {order.notas}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums text-[11px]">
          <div className="rounded-lg bg-white border border-slate-200/80 p-2">
            <span className="text-slate-500 block">Subtotal</span>
            <strong className="text-slate-900 text-xs">{formatUsd(order.subtotal_usd)}</strong>
          </div>
          <div className="rounded-lg bg-white border border-slate-200/80 p-2">
            <span className="text-slate-500 block">Delivery</span>
            <strong className="text-slate-900 text-xs">{formatUsd(order.delivery_usd)}</strong>
          </div>
          <div className="rounded-lg bg-white border border-slate-200/80 p-2">
            <span className="text-slate-500 block">Tasa BCV</span>
            <strong className="text-amber-700 text-xs">Bs. {Number(order.tasa_bcv || 0).toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </>
  );
}
