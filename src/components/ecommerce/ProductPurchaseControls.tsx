'use client';

import { Minus, Plus } from 'lucide-react';
import { Product, PurchaseMode } from '@/types';
import { splitUsdParts } from '@/lib/currency';
import { cn } from '@/lib/utils';

interface ProductPurchaseControlsProps {
  product: Product;
  mode: PurchaseMode;
  onModeChange: (mode: PurchaseMode) => void;
  unitsPerBox: number;
  boxAvailable: boolean;
  unitPriceValid: boolean;
  boxPriceValid: boolean;
  activePriceValid: boolean;
  hideZeroOptions?: boolean;
  isCompact: boolean;
  prices: { usdFormatted: string; vesFormatted: string };
  hasDiscount: boolean;
  inCartQty: number;
  canAddMore: boolean;
  onUpdateQuantity: (qty: number) => void;
}

export function ProductPurchaseControls({
  product,
  mode,
  onModeChange,
  unitsPerBox,
  boxAvailable,
  unitPriceValid,
  boxPriceValid,
  activePriceValid,
  hideZeroOptions = false,
  isCompact,
  prices,
  hasDiscount,
  inCartQty,
  canAddMore,
  onUpdateQuantity,
}: ProductPurchaseControlsProps) {
  const { intPart, decPart } = splitUsdParts(prices.usdFormatted);
  const showUnitOption = product.saleMode !== 'solo_caja' && (!hideZeroOptions || unitPriceValid || !boxPriceValid);
  const showBoxOption = product.saleMode !== 'solo_unidad' && (!hideZeroOptions || boxPriceValid);

  return (
    <>
      {!isCompact && (
        <div className="min-h-[36px] mt-2 mb-2 flex items-center">
          <div className="w-full flex items-center justify-center rounded-full bg-[#F1F5F9] border border-slate-200/80 px-1 sm:px-2 py-1 text-[11px] sm:text-xs min-w-0">
            {product.saleMode === 'solo_caja' ? (
              <span className="font-black text-[#0F172A] py-0.5 tabular-nums truncate">
                {boxPriceValid ? `Caja Cerrada x${unitsPerBox}` : 'Caja · Sin precio'}
              </span>
            ) : !showBoxOption ? (
              <span className="font-black text-[#0F172A] py-0.5 truncate">
                {unitPriceValid ? 'Solo por Unidad' : 'Sin precio disponible'}
              </span>
            ) : (
              <>
                {showUnitOption && (
                  <button
                    type="button"
                    disabled={!unitPriceValid}
                    onClick={(e) => {
                      e.preventDefault();
                      if (unitPriceValid) onModeChange('unidad');
                    }}
                    className={cn(
                      'flex-1 text-center py-0.5 px-1 sm:px-2 rounded-full transition-colors truncate',
                      !unitPriceValid
                        ? 'font-medium text-slate-400 cursor-not-allowed'
                        : mode === 'unidad'
                        ? 'font-black text-[#0F172A] bg-white shadow-2xs cursor-pointer'
                        : 'font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer'
                    )}
                  >
                    {unitPriceValid ? 'Unidad' : 'Und. N/D'}
                  </button>
                )}
                {showUnitOption && showBoxOption && (
                  <span className="text-slate-300 px-0.5 sm:px-1 select-none">|</span>
                )}
                <button
                  type="button"
                  disabled={!boxAvailable || !boxPriceValid || product.saleMode === 'solo_unidad'}
                  onClick={(e) => {
                    e.preventDefault();
                    if (boxAvailable && boxPriceValid && product.saleMode !== 'solo_unidad') {
                      onModeChange('caja');
                    }
                  }}
                  title={!boxPriceValid ? 'Caja sin precio disponible' : undefined}
                  className={cn(
                    'flex-1 text-center py-0.5 px-1 sm:px-2 rounded-full transition-colors truncate tabular-nums',
                    !boxAvailable || !boxPriceValid || product.saleMode === 'solo_unidad'
                      ? 'font-medium text-slate-400 cursor-not-allowed'
                      : mode === 'caja'
                      ? 'font-black text-[#0F172A] bg-white shadow-2xs cursor-pointer'
                      : 'font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer'
                  )}
                >
                  {!boxPriceValid
                    ? 'Caja N/D'
                    : unitsPerBox > 1
                    ? `Caja x${unitsPerBox}`
                    : 'Caja'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div
        className={cn(
          'mt-auto pt-2 border-t border-slate-100 flex items-end justify-between gap-2 min-w-0 min-h-[46px]',
          inCartQty > 0 && 'flex-col items-stretch sm:flex-row sm:flex-wrap sm:items-end'
        )}
      >
        <div className="flex flex-col items-start min-w-0 tabular-nums">
          {activePriceValid ? (
            <>
              <span
                className={cn(
                  'inline-flex items-start font-black tracking-tight leading-none text-[#0F172A]',
                  isCompact ? 'text-sm sm:text-base' : 'text-base sm:text-[21px]',
                  hasDiscount && 'text-[#0F172A]'
                )}
              >
                <span className="text-[0.62em] font-extrabold mr-0.5 mt-[0.12em]">$</span>
                <span>{intPart}</span>
                <span className="text-[0.58em] font-extrabold ml-0.5 mt-[0.12em]">.{decPart}</span>
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1 leading-tight truncate max-w-full">
                {prices.vesFormatted}
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-extrabold text-slate-600">
                No disponible
              </span>
              <span className="text-[11px] font-semibold text-slate-400 mt-1 leading-tight truncate max-w-full">
                Sin precio
              </span>
            </>
          )}
        </div>

        {/* Cápsula Sólida Navy '- N +' mostrada únicamente cuando el artículo está en el carrito */}
        {inCartQty > 0 && (
          <div
            className="inline-flex items-center justify-between rounded-full bg-[#0F172A] text-white px-1 py-0.5 shrink-0 tabular-nums shadow-2xs w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onUpdateQuantity(inCartQty - 1);
              }}
              className="flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-full transition-all active:scale-95 text-white hover:bg-white/15 cursor-pointer"
              aria-label="Disminuir cantidad"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2}/>
            </button>

            <span className="px-1.5 sm:px-2 text-xs sm:text-[13px] font-black min-w-[20px] text-center select-none">
              {inCartQty}
            </span>

            <button
              type="button"
              disabled={!canAddMore}
              onClick={(e) => {
                e.preventDefault();
                onUpdateQuantity(inCartQty + 1);
              }}
              className={cn(
                'flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-full transition-all active:scale-95',
                canAddMore
                  ? 'text-white hover:bg-white/15 cursor-pointer'
                  : 'text-white/40 cursor-not-allowed'
              )}
              aria-label="Aumentar cantidad"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2}/>
            </button>
          </div>
        )}
      </div>
    </>
  );
}

