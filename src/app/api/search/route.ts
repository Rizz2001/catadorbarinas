import { NextRequest, NextResponse } from 'next/server';
import { searchProducts } from '@/services/foxdata.service';
import { recordUserSearch } from '@/services/cms-catalog.service';
import { requireAdminUser } from '@/lib/supabase/api-auth';
import { createClientForServer } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const rawQuery = searchParams.get('q') || '';
  const q = rawQuery.trim().slice(0, 120);
  const group = searchParams.get('group') || undefined;
  const includeHidden = searchParams.get('includeHidden') === 'true';

  if (includeHidden) {
    const auth = await requireAdminUser();
    if (!auth.ok) return auth.response;
  }

  const rawLimit = Number(searchParams.get('limit') || '8');
  const maxAllowed = includeHidden ? 100 : 48;
  const limit = Number.isFinite(rawLimit)
    ? Math.min(maxAllowed, Math.max(1, Math.floor(rawLimit)))
    : 8;

  const shouldLog = searchParams.get('log') === 'true';

  if (!q || q.length < 2) {
    return NextResponse.json({ query: rawQuery, count: 0, products: [] });
  }

  try {
    const results = await searchProducts(q, group, includeHidden);
    const limited = results.slice(0, limit);

    if (shouldLog && !includeHidden) {
      let authUserId: string | null = null;
      let authUserEmail: string | null = null;
      let authUserName: string | null = null;

      try {
        const supabaseServer = await createClientForServer();
        const {
          data: { user },
        } = await supabaseServer.auth.getUser();
        if (user) {
          authUserId = user.id;
          authUserEmail = user.email ?? null;
          authUserName =
            typeof user.user_metadata?.nombre === 'string'
              ? user.user_metadata.nombre
              : null;
        }
      } catch {
        // Búsqueda anónima si no hay sesión
      }

      void recordUserSearch({
        termino: q,
        resultadosCount: results.length,
        usuarioId: authUserId,
        usuarioNombre: authUserName,
        usuarioEmail: authUserEmail,
        departamentoFiltro: group,
      });
    }

    return NextResponse.json({
      query: q,
      totalMatches: results.length,
      count: limited.length,
      products: limited,
    });
  } catch (error) {
    console.error('Error en API /api/search:', error);
    return NextResponse.json(
      { error: 'Error al buscar productos' },
      { status: 500 }
    );
  }
}
