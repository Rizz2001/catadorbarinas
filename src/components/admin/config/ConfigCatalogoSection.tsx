'use client';

import Link from 'next/link';
import { AlertTriangle, ArrowRight, FolderKanban, LayoutGrid, PackageX, Sliders } from 'lucide-react';
import { Switch } from '@/components/admin/ui';
import { StoreConfig, ZeroPriceBehavior } from '@/types';

interface ConfigCatalogoSectionProps {
  form: StoreConfig;
  onChange: (patch: Partial<StoreConfig>) => void;
}

/**
 * Regla global de inventario sin stock. La edición visual de portada, títulos y footer
 * fue consolidada en /admin/inicio para evitar duplicidades.
 */
export function ConfigCatalogoSection({ form, onChange }: ConfigCatalogoSectionProps) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50/70 border border-amber-200">
        <div className="flex items-start gap-2.5">
          <PackageX className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <h2 className="text-xs font-black text-slate-900 uppercase">
              Regla Global: Permitir Venta de Artículos Sin Stock
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Si está activo, los clientes podrán comprar productos con existencia 0 (bajo pedido). También puedes ajustarlo por producto individual desde Productos y Reglas.
            </p>
          </div>
        </div>
        <div className="shrink-0">
          <Switch
            label={form.permitir_venta_sin_stock_global ? 'Activado' : 'Desactivado'}
            labelPosition="start"
            size="sm"
            value={Boolean(form.permitir_venta_sin_stock_global)}
            onChange={(checked) => onChange({ permitir_venta_sin_stock_global: checked })}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <h2 className="text-xs font-black text-slate-900 uppercase">
              Comportamiento Global ante Precio $0 en FoxData
            </h2>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Define qué ocurre en la tienda pública cuando una presentación (Unidad o Caja) llega con precio 0 desde la Lista 5 del ERP.
            </p>
          </div>
        </div>
        <div className="shrink-0 min-w-[230px]">
          <select
            aria-label="Comportamiento ante precio cero"
            value={(form.comportamiento_precio_cero || 'show_unavailable') as ZeroPriceBehavior}
            onChange={(e) =>
              onChange({
                comportamiento_precio_cero: e.target.value as ZeroPriceBehavior,
              })
            }
            className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-900 focus:outline-none focus:border-catador-blue cursor-pointer"
          >
            <option value="show_unavailable">Mostrar como &ldquo;No disponible&rdquo; (deshabilitado)</option>
            <option value="hide">Ocultar opción / producto en tienda</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
          Accesos consolidados de apariencia y catálogo
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/admin/inicio?tab=sections"
            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-catador-blue p-3.5 transition-colors space-y-1 group"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900 group-hover:text-catador-blue">
              <LayoutGrid className="h-4 w-4 text-catador-blue" />
              Portada, Títulos y Footer
              <ArrowRight className="h-3.5 w-3.5 ml-auto" />
            </span>
            <p className="text-[11px] text-slate-500">
              Edita banners, tarjetas destacadas, ofertas, novedades y pie de página con vista previa.
            </p>
          </Link>

          <Link
            href="/admin/productos?view=rules"
            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-catador-blue p-3.5 transition-colors space-y-1 group"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900 group-hover:text-catador-blue">
              <Sliders className="h-4 w-4 text-catador-blue" />
              Productos, Fotos y Cajas
              <ArrowRight className="h-3.5 w-3.5 ml-auto" />
            </span>
            <p className="text-[11px] text-slate-500">
              Configura Unidad/Caja, oculta artículos y sube fotografías WebP.
            </p>
          </Link>

          <Link
            href="/admin/categorias"
            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-catador-blue p-3.5 transition-colors space-y-1 group"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900 group-hover:text-catador-blue">
              <FolderKanban className="h-4 w-4 text-catador-blue" />
              Categorías Visuales
              <ArrowRight className="h-3.5 w-3.5 ml-auto" />
            </span>
            <p className="text-[11px] text-slate-500">
              Organiza fotos, íconos y orden de departamentos en portada y catálogo.
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
