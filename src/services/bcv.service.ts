import { BcvRateInfo } from '@/types';
import { DEFAULT_BCV_RATE } from '@/lib/currency';

interface DolarApiResponseItem {
  moneda: string;
  fuente: string;
  nombre: string;
  compra: number | null;
  venta: number | null;
  promedio: number;
  fechaActualizacion: string;
}

export interface BcvFetchResult extends BcvRateInfo {
  fallback?: boolean;
}

const DOLAR_API_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const BCV_MEMORY_TTL_MS = 5 * 60 * 1000;

let cachedBcvRate: { data: BcvRateInfo; expiresAt: number } | null = null;

/**
 * Consulta la tasa oficial del BCV desde DolarApi (https://ve.dolarapi.com/v1/dolares/oficial).
 * Preserva la última tasa válida si ocurre un fallo temporal de red en lugar de degradar a DEFAULT_BCV_RATE.
 */
export async function fetchBcvRateFromDolarApi(forceFresh = false): Promise<BcvFetchResult> {
  const now = Date.now();
  if (!forceFresh && cachedBcvRate && cachedBcvRate.expiresAt > now) {
    return cachedBcvRate.data;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const fetchOptions: RequestInit = forceFresh
      ? { cache: 'no-store' }
      : { next: { revalidate: 300 } };

    const res = await fetch(DOLAR_API_URL, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`DolarApi respondió con HTTP ${res.status}`);
    }

    const payload: DolarApiResponseItem | DolarApiResponseItem[] = await res.json();
    const oficial = Array.isArray(payload)
      ? payload.find((item) => item.fuente === 'oficial')
      : payload;

    if (!oficial || typeof oficial.promedio !== 'number' || oficial.promedio <= 0) {
      throw new Error('Respuesta inválida en DolarApi oficial');
    }

    const result: BcvRateInfo = {
      rate: Number(oficial.promedio.toFixed(4)),
      lastUpdated: oficial.fechaActualizacion || new Date().toISOString(),
      source: 'BCV',
    };
    cachedBcvRate = { data: result, expiresAt: now + BCV_MEMORY_TTL_MS };
    return result;
  } catch (error) {
    console.error('Error al consultar DolarApi oficial para tasa BCV:', error);
    if (cachedBcvRate) {
      return {
        ...cachedBcvRate.data,
        fallback: true,
      };
    }
    return {
      rate: DEFAULT_BCV_RATE,
      lastUpdated: new Date().toISOString(),
      source: 'BCV',
      fallback: true,
    };
  } finally {
    clearTimeout(timeout);
  }
}
