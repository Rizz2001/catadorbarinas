import { NextRequest, NextResponse } from 'next/server';
import { requireRepartidorUser } from '@/lib/supabase/api-auth';
import { OrderError } from '@/services/order.service';
import { updateDriverOrderStatus } from '@/services/repartidor.service';

export const dynamic = 'force-dynamic';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRepartidorUser();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 });
    }

    const body = (await request.json()) as { estado_pedido?: string };
    if (body.estado_pedido !== 'en_camino' && body.estado_pedido !== 'entregado') {
      return NextResponse.json(
        { error: 'El piloto solo puede marcar "en_camino" o "entregado".' },
        { status: 400 }
      );
    }

    const order = await updateDriverOrderStatus(
      id,
      auth.context.user.id,
      body.estado_pedido
    );
    return NextResponse.json({ success: true, order });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: 'Error actualizando el estado de entrega.' },
      { status: 500 }
    );
  }
}
