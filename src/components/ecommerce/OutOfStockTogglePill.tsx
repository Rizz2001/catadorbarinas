'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { cn } from '@/lib/utils';

interface OutOfStockTogglePillProps {
  outOfStockCount?: number;
  compact?: boolean;
  className?: string;
}

/**
 * Píldora interactiva para que el cliente decida si desea mostrar productos agotados.
 * Por defecto está desactivada (los artículos sin stock permanecen ocultos).
 */
export function OutOfStockTogglePill({
  outOfStockCount,
  compact = false,
  className,
}: OutOfStockTogglePillProps) {
  const hydrated = useIsHydrated();
  const rawShowOutOfStock = useUiStore((state) => state.showOutOfStock);
  const toggleShowOutOfStock = useUiStore((state) => state.toggleShowOutOfStock);
  const showOutOfStock = hydrated ? rawShowOutOfStock : false;

  if (typeof outOfStockCount === 'number' && outOfStockCount <= 0 && !showOutOfStock) {
    return null;
  }

  const countSuffix =
    typeof outOfStockCount === 'number' && outOfStockCount > 0 ? ` (${outOfStockCount})` : '';

  return (
    <button
      type="button"
      onClick={toggleShowOutOfStock}
      aria-pressed={showOutOfStock}
      title={
        showOutOfStock
          ? 'Ocultar productos sin stock'
          : 'Mostrar también productos temporalmente agotados'
      }
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-extrabold transition-colors whitespace-nowrap cursor-pointer tabular-nums shrink-0',
        compact ? 'min-h-[32px] px-2.5 py-1 text-[11px]' : 'min-h-[38px] sm:min-h-[40px] px-3 sm:px-3.5 py-1.5 text-xs sm:text-[13px]',
        showOutOfStock
          ? 'bg-[#0F172A] text-white border-[#0F172A] hover:bg-[#001754]'
          : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F172A] hover:text-[#0F172A]',
        className
      )}
    >
      {showOutOfStock ? (
        <Eye className="h-3.5 w-3.5 text-[#EB9C53] shrink-0" strokeWidth={1.75} />
      ) : (
        <EyeOff className="h-3.5 w-3.5 text-slate-400 shrink-0" strokeWidth={1.75} />
      )}
      <span>
        {showOutOfStock ? `Mostrando agotados${countSuffix}` : `Ver agotados${countSuffix}`}
      </span>
    </button>
  );
}
