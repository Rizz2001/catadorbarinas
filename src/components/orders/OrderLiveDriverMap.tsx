'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Bike, Crosshair, MapPin, Navigation, Phone } from 'lucide-react';
import { useDriverLiveLocation } from '@/hooks/useDriverLiveLocation';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { calculateDistanceKm, hasValidGpsCoordinates } from '@/lib/delivery';
import type { PedidoConDetalles } from '@/types/supabase';

const LiveDriverMapCanvas = dynamic(() => import('./LiveDriverMapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="h-[240px] sm:h-[280px] w-full rounded-xl bg-slate-100 border border-slate-200 animate-pulse flex items-center justify-center text-xs font-bold text-slate-400">
      Cargando mapa en vivo...
    </div>
  ),
});

interface OrderLiveDriverMapProps {
  order: PedidoConDetalles;
}

export function OrderLiveDriverMap({ order }: OrderLiveDriverMapProps) {
  const [focusTrigger, setFocusTrigger] = useState(0);
  const storeConfig = useStoreConfigStore((s) => s.config);
  const hasLoadedConfig = useStoreConfigStore((s) => s.hasLoaded);
  const fetchConfig = useStoreConfigStore((s) => s.fetchConfig);

  useEffect(() => {
    if (!hasLoadedConfig) {
      void fetchConfig();
    }
  }, [hasLoadedConfig, fetchConfig]);

  const isTrackingActive =
    order.tipo_entrega === 'delivery' &&
    Boolean(order.repartidor_id) &&
    order.estado_pedido !== 'entregado' &&
    order.estado_pedido !== 'cancelado';

  const liveLocation = useDriverLiveLocation({
    repartidorId: order.repartidor_id,
    enabled: isTrackingActive,
    initialLocation: order.ubicacion_piloto ?? null,
  });

  if (!isTrackingActive) return null;

  const storeLat = Number(storeConfig?.tienda_lat ?? 8.6226);
  const storeLng = Number(storeConfig?.tienda_lng ?? -70.2075);
  const hasDriverCoords = hasValidGpsCoordinates(
    liveLocation?.latitud,
    liveLocation?.longitud
  );
  const hasDestCoords = hasValidGpsCoordinates(
    order.latitud_entrega,
    order.longitud_entrega
  );

  const remainingKm =
    hasDriverCoords && hasDestCoords
      ? calculateDistanceKm(
          liveLocation!.latitud,
          liveLocation!.longitud,
          order.latitud_entrega!,
          order.longitud_entrega!
        )
      : null;

  const driverName = order.repartidor?.nombre || 'Piloto Asignado';
  const driverPhone = order.repartidor?.telefono || '';
  const cleanPhone = driverPhone.replace(/\D/g, '');

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-[#0016C2] text-white flex items-center justify-center shrink-0">
            <Bike className="h-4.5 w-4.5 text-[#EB9C53]" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 truncate">
                Ubicación del Piloto en Tiempo Real
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-black text-emerald-700 shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                En vivo
              </span>
            </div>
            <p className="text-xs text-slate-600 font-semibold truncate">
              Piloto: <strong className="text-slate-900">{driverName}</strong>
              {remainingKm !== null ? ` · A ~${remainingKm} km del destino` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {cleanPhone && (
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-[#F7F8FA] hover:bg-slate-100 px-2.5 py-1.5 min-h-[36px] text-xs font-bold text-slate-800 transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-[#0016C2]" strokeWidth={1.8} />
              <span>Llamar</span>
            </a>
          )}
          {hasDriverCoords && (
            <button
              type="button"
              onClick={() => setFocusTrigger((c) => c + 1)}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1.5 min-h-[36px] text-xs font-extrabold text-[#00227B] transition-colors cursor-pointer"
            >
              <Crosshair className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Centrar</span>
            </button>
          )}
        </div>
      </div>

      <LiveDriverMapCanvas
        storeLat={storeLat}
        storeLng={storeLng}
        destLat={order.latitud_entrega}
        destLng={order.longitud_entrega}
        driverLat={liveLocation?.latitud ?? null}
        driverLng={liveLocation?.longitud ?? null}
        driverName={driverName}
        focusTrigger={focusTrigger}
      />

      <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-slate-500">
        <div className="flex items-center gap-3 flex-wrap font-semibold">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F172A] inline-block" />
            Bodegón
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-[#E07A1F]" />
            Entrega
          </span>
          <span className="inline-flex items-center gap-1">
            <Navigation className="h-3 w-3 text-[#0016C2]" />
            Piloto
          </span>
        </div>
        <span className="tabular-nums font-medium">
          {liveLocation?.updated_at
            ? `Última señal GPS: ${new Date(liveLocation.updated_at).toLocaleTimeString('es-VE')}`
            : order.estado_pedido === 'en_camino'
            ? 'Esperando señal GPS del piloto...'
            : 'El GPS se activará cuando el piloto marque "En camino".'}
        </span>
      </div>
    </section>
  );
}
