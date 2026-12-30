'use client';

import { Check, Minus, Plus, ShoppingCart, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductMobileStickyBarProps {
  safeQuantity: number;
  currentMax: number;
  allowBackorder?: boolean;
  hasActivePrice?: boolean;
  isOutOfStock: boolean;
  isAdded: boolean;
  purchasesPaused?: boolean;
  onQuantityChange: (qty: number) => void;
  onAddToCart: () => void;
  onDirectBuy: () => void;
}

/**
 * Barra inferior fija exclusiva para móvil (< 768px) en página de detalle de producto.
 */
export function ProductMobileStickyBar({
  safeQuantity,
  currentMax,
  allowBackorder,
  hasActivePrice = true,
  isOutOfStock,
  isAdded,
  purchasesPaused = false,
  onQuantityChange,
  onAddToCart,
  onDirectBuy,
}: ProductMobileStickyBarProps) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-8px_24px_-6px_rgba(15,23,42,0.12)] px-4 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] space-y-2">
      <div className="flex items-center gap-2.5">
        <div className="inline-flex items-center rounded-full bg-[#0F172A] text-white p-1 tabular-nums shrink-0 shadow-2xs">
          <button
            type="button"
            onClick={() => onQuantityChange(Math.max(1, safeQuantity - 1))}
            className="h-9 w-9 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
            aria-label="Disminuir cantidad"
          >
            <Minus className="h-4 w-4" strokeWidth={2.25} />
          </button>
          <span className="w-8 text-center text-sm font-black text-white select-none">
            {safeQuantity}
          </span>
          <button
            type="button"
            disabled={!allowBackorder && safeQuantity >= currentMax}
            onClick={() => onQuantityChange(Math.min(currentMax, safeQuantity + 1))}
            className="h-9 w-9 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-95 disabled:opacity-40 transition-all cursor-pointer"
            aria-label="Aumentar cantidad"
          >
            <Plus className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>

        <button
          type="button"
          onClick={onAddToCart}
          disabled={isOutOfStock}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 h-11 px-4 rounded-full font-extrabold text-sm transition-all active:scale-[0.98]',
            isOutOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : isAdded
              ? 'bg-emerald-600 text-white cursor-pointer'
              : 'bg-[#0F172A] hover:bg-[#001754] text-white cursor-pointer shadow-xs'
          )}
        >
          {isAdded ? (
            <Check className="h-4 w-4 shrink-0" strokeWidth={2} />
          ) : (
            <ShoppingCart className="h-4 w-4 shrink-0 text-[#EB9C53]" strokeWidth={1.75} />
          )}
          <span className="truncate">
            {!hasActivePrice
              ? 'No disponible'
              : isOutOfStock
              ? 'Agotado'
              : isAdded
              ? '¡Agregado!'
              : 'Agregar al carrito'}
          </span>
        </button>
      </div>

      <button
        type="button"
        onClick={onDirectBuy}
        disabled={isOutOfStock || purchasesPaused}
        className={cn(
          'w-full flex items-center justify-center gap-2 h-10 px-4 rounded-full font-extrabold text-[13px] border transition-all active:scale-[0.98]',
          isOutOfStock || purchasesPaused
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
            : 'bg-[#FEF3C7]/70 hover:bg-[#FEF3C7] text-[#8B3E03] border-[#EB9C53]/70 cursor-pointer'
        )}
      >
        <Zap className="h-4 w-4 text-[#D99B38] shrink-0" strokeWidth={1.75} />
        <span>
          {!hasActivePrice
            ? 'Sin precio disponible'
            : isOutOfStock
            ? 'Sin Existencias'
            : purchasesPaused
            ? 'Compras web pausadas'
            : 'Comprar ahora directo'}
        </span>
      </button>
    </div>
  );
}
