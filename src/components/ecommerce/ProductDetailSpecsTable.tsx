'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Product, PurchaseMode } from '@/types';
import { cn } from '@/lib/utils';

interface ProductDetailSpecsTableProps {
  product: Product;
  mode: PurchaseMode;
  unitsPerBox: number;
  collapsible?: boolean;
}

/**
 * Tabla técnica de especificaciones reales del producto.
 * En móvil puede mostrarse como acordeón cerrado por defecto.
 */
export function ProductDetailSpecsTable({
  product,
  mode,
  unitsPerBox,
  collapsible = false,
}: ProductDetailSpecsTableProps) {
  const [isOpen, setIsOpen] = useState(!collapsible);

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
      {collapsible ? (
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="w-full px-4 py-3 min-h-[44px] bg-white flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition-colors"
        >
          <span className="text-xs font-black uppercase tracking-wider text-slate-800">
            Ficha Técnica
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-slate-500 transition-transform duration-200 shrink-0',
              isOpen && 'rotate-180'
            )}
            strokeWidth={2}
          />
        </button>
      ) : (
        <div className="px-3.5 py-2 border-b border-slate-200/80 bg-white/60">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
            Ficha Técnica
          </h2>
        </div>
      )}

      {isOpen && (
        <dl className="divide-y divide-slate-200/70 border-t border-slate-200/70 text-xs">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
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
      )}
    </div>
  );
}
