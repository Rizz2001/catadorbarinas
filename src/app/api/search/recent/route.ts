import { NextResponse } from 'next/server';
import { createClientForServer, getSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * Devuelve las búsquedas recientes del usuario autenticado registradas en `historial_busquedas`
 * que hayan arrojado resultados válidos (`resultados_count > 0`), deduplicadas.
 * Para visitantes no autenticados devuelve lista vacía (se usa su almacenamiento local).
 */
export async function GET() {
  try {
    const supabaseServer = await createClientForServer();
    const {
      data: { user },
    } = await supabaseServer.auth.getUser();

    if (!user) {
      return NextResponse.json({ terms: [] });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from('historial_busquedas')
      .select('termino, termino_normalizado, resultados_count, created_at')
      .eq('usuario_id', user.id)
      .gt('resultados_count', 0)
      .order('created_at', { ascending: false })
      .limit(30);

    if (error || !data) {
      return NextResponse.json({ terms: [] });
    }

    const seen = new Set<string>();
    const uniqueTerms: string[] = [];

    for (const row of data) {
      const clean = (row.termino || '').trim();
      const norm = (row.termino_normalizado || clean.toLowerCase()).trim();
      if (clean.length >= 2 && !seen.has(norm)) {
        seen.add(norm);
        uniqueTerms.push(clean);
        if (uniqueTerms.length >= 6) break;
      }
    }

    return NextResponse.json({ terms: uniqueTerms });
  } catch {
    return NextResponse.json({ terms: [] });
  }
}

