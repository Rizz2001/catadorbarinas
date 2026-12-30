import { NextRequest, NextResponse } from 'next/server';
import { requireRepartidorUser } from '@/lib/supabase/api-auth';
import { OrderError } from '@/services/order.service';
import { claimOrderByDriver } from '@/services/repartidor.service';

export const dynamic = 'force-dynamic';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRepartidorUser();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: 'Pedido no encontrado' }, { status: 404 });
    }

    const order = await claimOrderByDriver(id, auth.context.user.id);
    return NextResponse.json({ success: true, order });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: 'No se pudo tomar el pedido.' },
      { status: 500 }
    );
  }
}
