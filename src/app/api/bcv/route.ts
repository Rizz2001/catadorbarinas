import { NextRequest, NextResponse } from 'next/server';
import { fetchBcvRateFromDolarApi } from '@/services/bcv.service';
import { getStoreConfigServer } from '@/services/cms.server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const forceFresh = request.nextUrl.searchParams.get('force') === '1';
    const storeConfig = await getStoreConfigServer(forceFresh);
    const cacheHeader = forceFresh
      ? 'no-store, max-age=0'
      : 'public, s-maxage=60, stale-while-revalidate=240';

    if (
      storeConfig?.bcv_usar_manual &&
      typeof storeConfig.bcv_tasa_manual === 'number' &&
      storeConfig.bcv_tasa_manual > 0
    ) {
      return NextResponse.json(
        {
          rate: Number(storeConfig.bcv_tasa_manual.toFixed(4)),
          lastUpdated: storeConfig.updated_at || new Date().toISOString(),
          source: 'Oficial' as const,
          manual: true,
        },
        {
          headers: {
            'Cache-Control': cacheHeader,
          },
        }
      );
    }

    const rateInfo = await fetchBcvRateFromDolarApi(forceFresh);
    return NextResponse.json(rateInfo, {
      headers: {
        'Cache-Control': cacheHeader,
      },
    });
  } catch (error) {
    console.error('Error en /api/bcv:', error);
    return NextResponse.json(
      { error: 'Error al obtener la tasa oficial BCV' },
      { status: 500 }
    );
  }
}
