import { NextResponse } from 'next/server';
import { requireAdminUser } from '@/lib/supabase/api-auth';
import { OrderError } from '@/services/order.service';
import { getDriversDirectoryForAdmin } from '@/services/repartidor.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  try {
    const drivers = await getDriversDirectoryForAdmin();
    return NextResponse.json({ drivers });
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json(
      { error: 'Error consultando el directorio de pilotos.' },
      { status: 500 }
    );
  }
}
