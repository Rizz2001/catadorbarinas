import { NextRequest, NextResponse } from 'next/server';
import { requireRepartidorUser } from '@/lib/supabase/api-auth';
import { OrderError } from '@/services/order.service';
import { upsertDriverLocation } from '@/services/repartidor.service';

export const dynamic = 'force-dynamic';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toFiniteOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export async function POST(request: NextRequest) {
  const auth = await requireRepartidorUser();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const latitud = toFiniteOrNull(body.latitud);
    const longitud = toFiniteOrNull(body.longitud);

    if (latitud === null || longitud === null) {
      return NextResponse.json(
        { error: 'Latitud y longitud válidas son requeridas.' },
        { status: 400 }
      );
    }

    const rawOrderId = typeof body.pedidoId === 'string' ? body.pedidoId : null;
    const pedidoId = rawOrderId && UUID_REGEX.test(rawOrderId) ? rawOrderId : null;

    const location = await upsertDriverLocation({
      repartidorId: auth.context.user.id,
      pedidoId,
      latitud,
      longitud,
      precisionMetros: toFiniteOrNull(body.precisionMetros),
      velocidad: toFiniteOrNull(body.velocidad),
      heading: toFiniteOrNull(body.heading),
    });

    return NextResponse.json({ success: true, location });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: 'Error guardando ubicación GPS del piloto.' },
      { status: 500 }
    );
  }
}
