import { NextRequest, NextResponse } from 'next/server';
import { fetchProductById } from '@/services/foxdata.service';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

interface ValidateItemInput {
  id: string;
  codGrupo?: string;
}

/**
 * Revalida precios, disponibilidad y stock real de los artículos almacenados en localStorage.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { items?: unknown };
    const rawItems = Array.isArray(body?.items) ? body.items : [];

    const uniqueTargets = new Map<string, ValidateItemInput>();
    for (const entry of rawItems.slice(0, 50)) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as Record<string, unknown>;
      const id = typeof rec.id === 'string' ? rec.id.trim() : '';
      if (!id || uniqueTargets.has(id)) continue;
      const codGrupo = typeof rec.codGrupo === 'string' ? rec.codGrupo.trim() : undefined;
      uniqueTargets.set(id, { id, codGrupo });
    }

    if (uniqueTargets.size === 0) {
      return NextResponse.json({ products: [] });
    }

    const resolved = await Promise.all(
      Array.from(uniqueTargets.values()).map(({ id, codGrupo }) =>
        fetchProductById(id, codGrupo, true)
      )
    );

    const products = resolved.filter((p): p is Product => Boolean(p));
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ products: [] });
  }
}
