'use client';

import { Product, PurchaseMode } from '@/types';

interface ProductDetailSpecsTableProps {
  product: Product;
  mode: PurchaseMode;
  unitsPerBox: number;
}

/**
 * Tabla técnica compacta de especificaciones reales del producto (SKU, Marca, Categoría, Presentación).
 */
export function ProductDetailSpecsTable({
  product,
  mode,
  unitsPerBox,
}: ProductDetailSpecsTableProps) {
  const presentationValue =
    mode === 'caja'
      ? `${product.boxUnitLabel || 'Caja'} cerrada (${unitsPerBox} ${product.unit.toLowerCase()}s)`
      : `Por unidad (1 ${product.unit.toLowerCase()})`;

  const saleModeLabel =
    product.saleMode === 'solo_caja'
      ? 'Solo Caja Cerrada'
      : product.saleMode === 'solo_unidad'
      ? 'Solo Detal (Unidad)'
      : 'Detal (Unidad) y Mayor (Caja)';

  const rows = [
    { label: 'SKU / Código', value: product.sku, mono: true },
    { label: 'Marca', value: product.brand || 'EL CATADOR.' },
    { label: 'Categoría', value: product.category },
    { label: 'Presentación activa', value: presentationValue },
    { label: 'Modalidad de venta', value: saleModeLabel },
  ];

  return (
    <div className="rounded-xl border border-slate-200/80 bg-[#F7F8FA] overflow-hidden">
      <div className="px-3.5 py-2 border-b border-slate-200/80 bg-white/60">
        <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
          Ficha Técnica
        </h2>
      </div>
      <dl className="divide-y divide-slate-200/70 text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-2">
            <dt className="font-semibold text-slate-500 shrink-0">{row.label}</dt>
            <dd
              className={`font-bold text-slate-900 text-right truncate ${
                row.mono ? 'tabular-nums font-mono' : ''
              }`}
              title={row.value}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
