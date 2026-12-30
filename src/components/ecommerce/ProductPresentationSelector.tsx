'use client';

import { Box, Package } from 'lucide-react';
import { Product, PurchaseMode } from '@/types';
import { cn } from '@/lib/utils';

interface ProductPresentationSelectorProps {
  product: Product;
  mode: PurchaseMode;
  unitsPerBox: number;
  maxBoxesAllowed: number;
  hasUnitPrice: boolean;
  hasBoxPrice: boolean;
  hideZeroOptions?: boolean;
  unitPriceFormatted: string;
  boxPriceFormatted: string;
  onModeSwitch: (nextMode: PurchaseMode) => void;
}

export function ProductPresentationSelector({
  product,
  mode,
  unitsPerBox,
  maxBoxesAllowed,
  hasUnitPrice,
  hasBoxPrice,
  hideZeroOptions = false,
  unitPriceFormatted,
  boxPriceFormatted,
  onModeSwitch,
}: ProductPresentationSelectorProps) {
  const showUnitCard =
    product.saleMode !== 'solo_caja' &&
    (!hideZeroOptions || hasUnitPrice || !hasBoxPrice);
  const showBoxCard =
    product.saleMode !== 'solo_unidad' &&
    (!hideZeroOptions || hasBoxPrice || !hasUnitPrice);

  const isUnitDisabled = !hasUnitPrice;
  const isBoxPriceMissing = !hasBoxPrice;
  const isBoxUnavailable = isBoxPriceMissing || (maxBoxesAllowed <= 0 && !product.allowBackorder);

  return (
    <div className="space-y-2">
      <span className="text-xs font-extrabold text-slate-600 uppercase tracking-wide block">
        Presentación de compra
      </span>
      <div
        className={cn(
          'grid gap-2.5',
          showUnitCard && showBoxCard ? 'grid-cols-2' : 'grid-cols-1'
        )}
      >
        {showUnitCard && (
          <button
            type="button"
            disabled={isUnitDisabled}
            onClick={() => {
              if (!isUnitDisabled) onModeSwitch('unidad');
            }}
            className={cn(
              'flex flex-col justify-between gap-1 px-3 sm:px-3.5 py-2.5 sm:py-3 rounded-xl border text-left transition-colors min-w-0',
              isUnitDisabled
                ? 'border-slate-200 bg-slate-50 opacity-65 cursor-not-allowed'
                : mode === 'unidad'
                ? 'border-[#0F172A] bg-blue-50/40 ring-2 ring-[#0F172A]/15 cursor-pointer'
                : 'border-slate-200 bg-white hover:border-slate-300 cursor-pointer'
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900 min-w-0">
              <Box className="h-4 w-4 text-catador-blue shrink-0" strokeWidth={1.5} />
              <span className="truncate">Unidad</span>
            </span>
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              {hasUnitPrice ? (
                <>
                  <span className="text-sm font-black text-catador-blue tabular-nums shrink-0">
                    {unitPriceFormatted}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                    · 1 {product.unit.toLowerCase()}
                  </span>
                </>
              ) : (
                <span className="text-xs font-bold text-slate-500">Sin precio</span>
              )}
            </div>
          </button>
        )}

        {showBoxCard && (
          <button
            type="button"
            disabled={isBoxUnavailable}
            onClick={() => {
              if (!isBoxUnavailable) onModeSwitch('caja');
            }}
            className={cn(
              'flex flex-col justify-between gap-1 px-3 sm:px-3.5 py-2.5 sm:py-3 rounded-xl border text-left transition-colors min-w-0',
              isBoxUnavailable
                ? 'border-slate-200 bg-slate-50 opacity-65 cursor-not-allowed'
                : mode === 'caja'
                ? 'border-[#0F172A] bg-blue-50/40 ring-2 ring-[#0F172A]/15 cursor-pointer'
                : 'border-slate-200 bg-white hover:border-slate-300 cursor-pointer'
            )}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <Package className="h-4 w-4 text-catador-amber shrink-0" strokeWidth={1.5} />
              <span className="text-xs font-black text-slate-900 truncate">
                {product.boxUnitLabel || 'Caja'} x{unitsPerBox}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              {hasBoxPrice ? (
                <>
                  <span className="text-sm font-black text-catador-blue tabular-nums shrink-0">
                    {boxPriceFormatted}
                  </span>
                  {isBoxUnavailable && (
                    <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">
                      Mín. {unitsPerBox} und
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs font-bold text-slate-500">No disponible</span>
              )}
            </div>
          </button>
        )}
      </div>
    </div>
  );
}
