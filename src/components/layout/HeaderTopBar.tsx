'use client';

import { useEffect } from 'react';
import { RefreshCw, MapPin, Phone } from 'lucide-react';
import { useBcvStore } from '@/store/useBcvStore';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { supabase } from '@/lib/supabase/client';
import { APP_CONFIG } from '@/constants/config';
import { cn } from '@/lib/utils';
import type { StoreConfig } from '@/types';

export function HeaderTopBar() {
  const { rateInfo, fetchRate, isLoading } = useBcvStore();
  const storeConfig = useStoreConfigStore((state) => state.config);
  const fetchConfig = useStoreConfigStore((state) => state.fetchConfig);
  const applyRealtimeConfig = useStoreConfigStore((state) => state.applyRealtimeConfig);

  useEffect(() => {
    void fetchRate(false);
    void fetchConfig(false);

    // Escucha cambios en tiempo real desde configuracion_tienda (tasa BCV manual o pausa de compras)
    const channel = supabase
      .channel('store-config-bcv-live')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'configuracion_tienda',
          filter: 'id=eq.general',
        },
        (payload: { new?: Partial<StoreConfig> }) => {
          if (payload?.new) {
            void applyRealtimeConfig(payload.new);
          }
        }
      )
      .subscribe();

    let lastVisibilityCheck = Date.now();
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      // Revalida como máximo cada 5 minutos al volver a la pestaña (Realtime cubre cambios inmediatos del CMS)
      if (now - lastVisibilityCheck < 5 * 60 * 1000) return;
      lastVisibilityCheck = now;
      void fetchRate(false);
    };

    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    return () => {
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      void supabase.removeChannel(channel);
    };
  }, [fetchRate, fetchConfig, applyRealtimeConfig]);

  const formattedRate = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rateInfo.rate);

  return (
    <>
      <div className="md:hidden bg-[#081229] text-white py-1.5 px-2.5 border-b border-white/10">
        <p className="text-[10.5px] min-[375px]:text-[11px] font-bold tracking-tight text-center leading-tight whitespace-nowrap truncate">
          <span className="text-white/90">Sede ({APP_CONFIG.city})</span>
          <span className="mx-1.5 text-[#EB9C53]">•</span>
          <button
            type="button"
            onClick={() => fetchRate(true)}
            disabled={isLoading}
            className="text-[#EB9C53] font-black tabular-nums cursor-pointer"
          >
            Tasa BCV: Bs. {formattedRate}
          </button>
          <span className="mx-1.5 text-[#EB9C53]">•</span>
          <span className="text-white/90">Envío gratis pick-up</span>
        </p>
      </div>

      <div className="hidden md:block bg-[#F7F8FA] text-slate-700 py-2 border-b border-slate-200/80">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-[13px] sm:text-sm text-slate-700 min-w-0 flex-1 truncate">
          <span className="inline-flex items-center gap-1.5 truncate font-semibold text-slate-800">
            <MapPin className="h-3.5 w-3.5 text-catador-amber shrink-0" strokeWidth={1.5}/>
            <span className="truncate">
              {storeConfig?.direccion_fisica || `${APP_CONFIG.city}, ${APP_CONFIG.country}`}
            </span>
          </span>
          <span className="hidden md:inline text-slate-300">·</span>
          <span className="hidden md:inline-flex items-center gap-1.5 shrink-0 text-slate-700 font-semibold tabular-nums">
            <Phone className="h-3.5 w-3.5 text-catador-blue shrink-0" strokeWidth={1.5}/>
            <span>{storeConfig?.telefono_atencion || APP_CONFIG.phone}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => fetchRate(true)}
          disabled={isLoading}
          title="Tasa oficial BCV sincronizada en vivo. Clic para actualizar."
          className="lg:hidden inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D99B38] to-[#C88A28] px-3 py-1 text-xs font-extrabold text-white transition-colors cursor-pointer shrink-0 tabular-nums"
        >
          <span>Tasa BCV: Bs. {formattedRate}</span>
          <RefreshCw
            className={cn(
              'h-3 w-3 text-white transition-transform shrink-0',
              isLoading && 'animate-spin'
            )}
          strokeWidth={1.5}/>
        </button>

        <span className="hidden lg:inline-flex items-center gap-2 text-xs font-bold text-slate-600">
          <span>
            {storeConfig?.transferencia_activa === false
              ? 'Pago Móvil · Zelle · Efectivo USD'
              : 'Pago Móvil · Transferencia · Zelle · Efectivo USD'}
          </span>
        </span>
      </div>
    </div>
    </>
  );
}
