'use client';

import { create } from 'zustand';
import { StoreConfig } from '@/types';
import { APP_CONFIG, OFFICIAL_LOGO_PATH } from '@/constants/config';
import { DEFAULT_SEASONAL_EFFECT } from '@/constants/seasonal-effects';
import { STORE_HOURS_DISPLAY } from '@/lib/schedule';
import { MOCK_HOME_CMS_RESPONSE } from '@/constants/home-cms.mock';
import { getStoreConfig, updateStoreConfig as updateStoreConfigService } from '@/services/cms.service';

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  id: 'general',
  nombre_tienda: APP_CONFIG.name,
  razon_social: APP_CONFIG.legalName,
  rif: APP_CONFIG.rif,
  telefono_atencion: APP_CONFIG.phone,
  direccion_fisica: APP_CONFIG.address,
  horario_despacho: STORE_HOURS_DISPLAY,
  delivery_base_usd: 1.5,
  delivery_corta_usd: 1.5,
  delivery_media_usd: 2.5,
  delivery_larga_usd: 3.5,
  delivery_extralarga_usd: 4.5,
  delivery_por_km_usd: 0.45,
  delivery_max_cajas_motorizado: 2,
  delivery_max_unidades_motorizado: 24,
  delivery_recargo_vehiculo_usd: 3.5,
  permitir_venta_sin_stock_global: false,
  compras_web_activas: true,
  compras_pausadas_mensaje: null,
  delivery_gratis_minimo_usd: APP_CONFIG.freeShippingThresholdUsd,
  pago_movil_banco: 'Banesco (0134)',
  pago_movil_telefono: '0414-5738890',
  pago_movil_cedula: 'J-50123456-7',
  zelle_email: 'pagos@grancatadorbarinas.com',
  zelle_titular: 'Gran Catador LLC',
  transferencia_activa: true,
  transferencia_banco: 'Banco Mercantil (0105)',
  transferencia_cuenta: '01050616611616161043',
  transferencia_titular: 'Maria Milagros Garcia',
  transferencia_cedula: 'V-22582611',
  transferencia_tipo_cuenta: 'Cuenta Corriente',
  bcv_tasa_manual: null,
  bcv_usar_manual: false,
  logo_url: OFFICIAL_LOGO_PATH,
  logo_alto_px: 44,
  logo_ancho_px: 200,
  catalogo_titulo: 'Catálogo General Bodegón',
  catalogo_subtitulo: 'Inventario en tiempo real sincronizado con precios oficiales en $ USD y Bs. BCV',
  efecto_temporada: DEFAULT_SEASONAL_EFFECT,
  seccion_confianza_activa: true,
  metricas_confianza: MOCK_HOME_CMS_RESPONSE.trustBadges,
  footer_descripcion:
    'Distribuidora y bodegón en Barinas con venta al detal por unidad y al mayor por caja cerrada con despacho express.',
  footer_transparencia_texto:
    'Todos nuestros precios están expresados en Dólares ($ USD) y Bolívares (Bs. / VES) calculados a la tasa oficial vigente del Banco Central de Venezuela (BCV).',
  footer_subdireccion: 'C.C. Ciudad Catador • Barinas, Estado Barinas, Venezuela',
};

interface StoreConfigState {
  config: StoreConfig;
  isLoading: boolean;
  hasLoaded: boolean;
  fetchConfig: (force?: boolean) => Promise<void>;
  applyRealtimeConfig: (nextConfig: Partial<StoreConfig>) => Promise<void>;
  updateConfig: (patch: Partial<StoreConfig>) => Promise<StoreConfig>;
}

async function syncBcvWithStoreConfig(cfg: StoreConfig) {
  const { useBcvStore } = await import('./useBcvStore');
  if (
    cfg.bcv_usar_manual &&
    typeof cfg.bcv_tasa_manual === 'number' &&
    cfg.bcv_tasa_manual > 0
  ) {
    useBcvStore.getState().setRate(cfg.bcv_tasa_manual, 'Oficial');
  } else if (!cfg.bcv_usar_manual && useBcvStore.getState().rateInfo.source === 'Oficial') {
    await useBcvStore.getState().fetchRate(true);
  }
}

export const useStoreConfigStore = create<StoreConfigState>((set, get) => ({
  config: DEFAULT_STORE_CONFIG,
  isLoading: false,
  hasLoaded: false,

  fetchConfig: async (force = false) => {
    if (get().hasLoaded && !force) return;
    set({ isLoading: true });
    try {
      const data = await getStoreConfig();
      if (data) {
        const merged = { ...DEFAULT_STORE_CONFIG, ...data };
        set({ config: merged, hasLoaded: true });
        await syncBcvWithStoreConfig(merged);
      }
    } catch (err) {
      console.error('Error sincronizando store config:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  applyRealtimeConfig: async (nextConfig: Partial<StoreConfig>) => {
    const merged = { ...get().config, ...nextConfig };
    set({ config: merged, hasLoaded: true });
    await syncBcvWithStoreConfig(merged);
  },

  updateConfig: async (patch: Partial<StoreConfig>) => {
    set({ isLoading: true });
    try {
      const updated = await updateStoreConfigService(patch);
      const merged = { ...get().config, ...updated };
      set({ config: merged, hasLoaded: true });

      const bcvTouched = 'bcv_usar_manual' in patch || 'bcv_tasa_manual' in patch;
      if (bcvTouched) {
        const { useBcvStore } = await import('./useBcvStore');
        if (
          merged.bcv_usar_manual &&
          typeof merged.bcv_tasa_manual === 'number' &&
          merged.bcv_tasa_manual > 0
        ) {
          useBcvStore.getState().setRate(merged.bcv_tasa_manual, 'Oficial');
        }
      }

      try {
        await fetch('/api/admin/revalidate', { method: 'POST' });
        if (bcvTouched && !merged.bcv_usar_manual) {
          const { useBcvStore } = await import('./useBcvStore');
          await useBcvStore.getState().fetchRate(true);
        }
      } catch {
        // Revalidación silenciosa
      }
      return updated;
    } finally {
      set({ isLoading: false });
    }
  },
}));
