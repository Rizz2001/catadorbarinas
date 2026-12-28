import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_BCV_RATE } from '@/lib/currency';
import { BcvRateInfo } from '@/types';

interface BcvApiResponse extends BcvRateInfo {
  fallback?: boolean;
  manual?: boolean;
}

interface BcvStoreState {
  rateInfo: BcvRateInfo;
  lastSyncedAt: number;
  isLoading: boolean;
  error: string | null;
  fetchRate: (force?: boolean) => Promise<void>;
  setRate: (rate: number, source?: 'BCV' | 'Oficial') => void;
}

const CLIENT_FRESH_TTL_MS = 60 * 1000;
let inFlightFetch: Promise<void> | null = null;
let inFlightForced = false;
let requestSequence = 0;

export const useBcvStore = create<BcvStoreState>()(
  persist(
    (set, get) => ({
      rateInfo: {
        rate: DEFAULT_BCV_RATE,
        lastUpdated: new Date().toISOString(),
        source: 'BCV',
        changePercentage: 0,
      },
      lastSyncedAt: 0,
      isLoading: false,
      error: null,

      fetchRate: async (force = false) => {
        const { rateInfo, lastSyncedAt } = get();
        const nowMs = Date.now();
        const isFresh =
          lastSyncedAt > 0 &&
          nowMs - lastSyncedAt < CLIENT_FRESH_TTL_MS &&
          rateInfo.rate > 0 &&
          rateInfo.rate !== DEFAULT_BCV_RATE;

        if (!force && isFresh) {
          return;
        }

        // Deduplicar peticiones simultáneas del mismo nivel; un force=true nunca se descarta
        if (inFlightFetch && (!force || inFlightForced)) {
          return inFlightFetch;
        }

        const seq = ++requestSequence;
        inFlightForced = force;
        set({ isLoading: true, error: null });

        const promise = (async () => {
          try {
            const url = force ? `/api/bcv?force=1&t=${Date.now()}` : '/api/bcv';
            const res = await fetch(url, { cache: 'no-store' });
            if (!res.ok) {
              throw new Error(`HTTP ${res.status}`);
            }

            const data: BcvApiResponse = await res.json();
            if (seq !== requestSequence) {
              return;
            }

            const currentRate = get().rateInfo.rate;
            const hasValidLiveRate = currentRate > 0 && currentRate !== DEFAULT_BCV_RATE;

            // Si upstream falló con fallback de emergencia y ya tenemos tasa válida, conservarla
            if (data.fallback && hasValidLiveRate && data.rate === DEFAULT_BCV_RATE) {
              set({
                isLoading: false,
                error: 'No se pudo refrescar desde DolarApi; se conserva la última tasa válida.',
              });
              return;
            }

            if (data && typeof data.rate === 'number' && data.rate > 0) {
              set({
                rateInfo: {
                  rate: data.rate,
                  lastUpdated: data.lastUpdated || new Date().toISOString(),
                  source: data.source || 'BCV',
                  changePercentage: data.changePercentage ?? 0,
                },
                lastSyncedAt: Date.now(),
                isLoading: false,
                error: null,
              });
            } else {
              set({ isLoading: false });
            }
          } catch (err) {
            if (seq === requestSequence) {
              console.error('Error al sincronizar tasa BCV:', err);
              set({
                isLoading: false,
                error: err instanceof Error ? err.message : 'Error al obtener tasa BCV',
              });
            }
          } finally {
            if (seq === requestSequence) {
              inFlightFetch = null;
              inFlightForced = false;
            }
          }
        })();

        inFlightFetch = promise;
        return promise;
      },

      setRate: (rate: number, source = 'BCV') => {
        if (!Number.isFinite(rate) || rate <= 0) return;
        requestSequence++;
        set((state) => ({
          rateInfo: {
            ...state.rateInfo,
            rate: Number(rate.toFixed(4)),
            lastUpdated: new Date().toISOString(),
            source,
          },
          lastSyncedAt: Date.now(),
          error: null,
        }));
      },
    }),
    {
      name: 'gran-catador-bcv',
      partialize: (state) => ({
        rateInfo: state.rateInfo,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
