'use client';

import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { QuickCategoriesEditor } from '@/components/admin';
import { AdminPageHeader } from '@/components/admin/ui';

export default function AdminCategoriasPage() {
  return (
    <main className="p-4 sm:p-6 space-y-5 max-w-6xl min-w-0">
      <AdminPageHeader
        section="Navegación y Catálogo"
        title="Categorías Visuales y Accesos Rápidos"
        description="Único lugar para editar fotos, íconos, tarjetas destacadas y orden tanto en la portada como en /catalogo."
        actions={
          <Link
            href="/catalogo"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] px-3.5 rounded-lg border border-slate-200 bg-white hover:border-catador-blue hover:text-catador-blue text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Abrir /catalogo en Vivo</span>
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        }
      />

      <QuickCategoriesEditor showWireframePreview />
    </main>
  );
}
