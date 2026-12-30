'use client';

import { AlertTriangle, Edit3, Eye, EyeOff, Flame, Package, TrendingUp } from 'lucide-react';
import { Product, ProductCmsConfig } from '@/types';
import { formatUsd } from '@/lib/currency';
import { getDefaultPurchaseMode, getEffectivePriceUsd } from '@/lib/inventory';
import { cn } from '@/lib/utils';

interface AdminProductRuleRowProps {
  product: Product;
  config?: ProductCmsConfig;
  isSaving: boolean;
  onQuickToggle: (
    product: Product,
    field: 'es_tendencia' | 'es_oferta_destacada' | 'oculto_en_web'
  ) => void;
  onEdit: (product: Product) => void;
}

export function AdminProductRuleRow({
  product,
  config,
  isSaving,
  onQuickToggle,
  onEdit,
}: AdminProductRuleRowProps) {
  const saleMode = config?.modalidad_venta || product.saleMode || 'ambos';
  const isTrend = Boolean(config?.es_tendencia ?? product.isWeeklyTrend);
  const isDeal = Boolean(config?.es_oferta_destacada ?? product.isDealOfTheDay);
  const isHidden = Boolean(config?.oculto_en_web ?? product.hiddenFromStore);
  const unitsBox = config?.unidades_por_caja_custom || product.unitsPerBox || 12;
  const defaultMode = getDefaultPurchaseMode({ ...product, saleMode });
  const displayPriceUsd =
    saleMode === 'solo_caja' && config?.precio_caja_usd_custom && config.precio_caja_usd_custom > 0
      ? Number(config.precio_caja_usd_custom)
      : getEffectivePriceUsd({ ...product, saleMode }, defaultMode);
  const hasManualBoxPrice = Boolean(
    config?.precio_caja_usd_custom && Number(config.precio_caja_usd_custom) > 0
  );
  const zeroIssue = product.zeroPriceIssue;
  const zeroIssueLabel =
    zeroIssue === 'both'
      ? 'Unidad y Caja en $0'
      : zeroIssue === 'unit'
      ? 'Unidad sin precio ($0)'
      : zeroIssue === 'box'
      ? 'Caja sin precio ($0)'
      : product.priceUsd <= 0
      ? 'Sin precio ($0)'
      : null;

  return (
    <div
      className={cn(
        'p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors',
        isHidden ? 'bg-rose-50/50' : 'hover:bg-slate-50'
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 tabular-nums">
          <span className="text-xs font-mono font-black text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            #{product.sku}
          </span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800">
            Stock: {product.stockQuantity} und
          </span>
          <span className="text-xs font-black px-2.5 py-0.5 rounded-md bg-blue-50 text-catador-blue border border-blue-200">
            <Package className="h-3.5 w-3.5 inline mr-1" strokeWidth={1.5} />
            {saleMode === 'solo_unidad'
              ? 'Solo Unidad'
              : saleMode === 'solo_caja'
              ? `Solo Caja x${unitsBox}`
              : `Unidad y Caja x${unitsBox}`}
          </span>
          {hasManualBoxPrice && (
            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
              Caja manual ({formatUsd(Number(config?.precio_caja_usd_custom))})
            </span>
          )}
          {zeroIssueLabel && (
            <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{zeroIssueLabel}</span>
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2 mt-1.5">
          <h3 className="text-sm font-black text-slate-900 truncate">{product.name}</h3>
          <span
            className={cn(
              'text-sm font-black tabular-nums shrink-0',
              displayPriceUsd > 0 ? 'text-catador-blue' : 'text-rose-600'
            )}
          >
            {displayPriceUsd > 0
              ? `${formatUsd(displayPriceUsd)}${defaultMode === 'caja' ? ' / caja' : ''}`
              : 'Sin precio ($0)'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          disabled={isSaving}
          onClick={() => onQuickToggle(product, 'es_tendencia')}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-colors cursor-pointer',
            isTrend
              ? 'bg-catador-blue text-white border-catador-blue'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          )}
        >
          <TrendingUp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span>Tendencia</span>
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => onQuickToggle(product, 'es_oferta_destacada')}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-colors cursor-pointer',
            isDeal
              ? 'bg-catador-amber text-white border-catador-amber'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          )}
        >
          <Flame className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span>Oferta</span>
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => onQuickToggle(product, 'oculto_en_web')}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-colors cursor-pointer',
            isHidden
              ? 'bg-rose-600 text-white border-rose-600'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          )}
        >
          {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{isHidden ? 'Oculto' : 'Visible'}</span>
        </button>

        <button
          type="button"
          onClick={() => onEdit(product)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black whitespace-nowrap cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span>Foto / Ficha</span>
        </button>
      </div>
    </div>
  );
}
