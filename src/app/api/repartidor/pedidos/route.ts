import { NextResponse } from 'next/server';
import { requireRepartidorUser } from '@/lib/supabase/api-auth';
import { OrderError } from '@/services/order.service';
import { getDriverBoard } from '@/services/repartidor.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireRepartidorUser();
  if (!auth.ok) return auth.response;

  try {
    const board = await getDriverBoard(auth.context.user.id);
    return NextResponse.json(board);
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: 'Error consultando las entregas del piloto.' },
      { status: 500 }
    );
  }
}
