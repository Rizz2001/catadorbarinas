'use client';

import { AlertTriangle, Check, Minus, Plus, ShieldCheck, ShoppingCart, Zap } from 'lucide-react';
import { PurchaseMode } from '@/types';
import { splitUsdParts } from '@/lib/currency';
import { cn } from '@/lib/utils';

interface ProductDetailBuyBoxProps {
  mode: PurchaseMode;
  unitsPerBox: number;
  safeQuantity: number;
  currentMax: number;
  allowBackorder?: boolean;
  isOutOfStock: boolean;
  isAdded: boolean;
  feedbackMsg: string | null;
  priceContextLabel: string;
  totalUsdFormatted: string;
  totalVesFormatted: string;
  transferActive?: boolean;
  onQuantityChange: (qty: number) => void;
  onAddToCart: () => void;
  onDirectBuy: () => void;
}

export function ProductDetailBuyBox({
  mode,
  unitsPerBox,
  safeQuantity,
  currentMax,
  allowBackorder,
  isOutOfStock,
  isAdded,
  feedbackMsg,
  priceContextLabel,
  totalUsdFormatted,
  totalVesFormatted,
  transferActive = true,
  onQuantityChange,
  onAddToCart,
  onDirectBuy,
}: ProductDetailBuyBoxProps) {
  const requiredBaseUnits = safeQuantity * (mode === 'caja' ? unitsPerBox : 1);
  const { intPart, decPart } = splitUsdParts(totalUsdFormatted);
  const paymentMethods = [
    'Pago Móvil',
    ...(transferActive ? ['Transferencia'] : []),
    'Zelle',
    'Efectivo USD',
  ];

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="rounded-xl bg-[#F7F8FA] border border-slate-200/80 p-3.5 space-y-1 tabular-nums">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
          {priceContextLabel}
        </span>
        <p className="inline-flex items-start text-3xl font-black text-[#0F172A] tracking-tight leading-none">
          <span className="text-[0.58em] font-extrabold mr-0.5 mt-[0.12em]">$</span>
          <span>{intPart}</span>
          <span className="text-[0.55em] font-extrabold ml-0.5 mt-[0.12em]">.{decPart}</span>
        </p>
        <p className="text-sm font-extrabold text-slate-600">
          {totalVesFormatted} <span className="text-slate-500 font-bold">BCV</span>
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-slate-700">Cantidad</span>
          {mode === 'caja' && (
            <span className="text-[11px] font-bold text-slate-500 tabular-nums">
              Equivale a {requiredBaseUnits} und
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center rounded-full bg-[#0F172A] text-white p-1 tabular-nums shadow-2xs">
            <button
              type="button"
              onClick={() => onQuantityChange(Math.max(1, safeQuantity - 1))}
              className="h-8 w-8 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
              aria-label="Disminuir cantidad"
            >
              <Minus className="h-4 w-4" strokeWidth={2}/>
            </button>
            <span className="w-9 text-center text-sm font-black text-white select-none">
              {safeQuantity}
            </span>
            <button
              type="button"
              disabled={!allowBackorder && safeQuantity >= currentMax}
              onClick={() => onQuantityChange(Math.min(currentMax, safeQuantity + 1))}
              className="h-8 w-8 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-95 disabled:opacity-40 transition-all cursor-pointer"
              aria-label="Aumentar cantidad"
            >
              <Plus className="h-4 w-4" strokeWidth={2}/>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {[2, 6, 12].map((preset) =>
              preset <= currentMax ? (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onQuantityChange(preset)}
                  className={cn(
                    'px-3 h-8 rounded-full text-xs font-extrabold border transition-all active:scale-95 cursor-pointer tabular-nums',
                    safeQuantity === preset
                      ? 'bg-[#FEF3C7] text-[#8B3E03] border-[#EB9C53]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0F172A]'
                  )}
                >
                  {preset}
                </button>
              ) : null
            )}
          </div>
        </div>
      </div>

      {feedbackMsg && (
        <div className="flex items-center gap-2 text-xs font-bold text-[#8B3E03] bg-catador-amber-soft border border-catador-amber-oak/60 rounded-xl px-3 py-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-catador-amber" strokeWidth={1.5}/>
          <span>{feedbackMsg}</span>
        </div>
      )}

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onAddToCart}
          disabled={isOutOfStock}
          className={cn(
            'hidden md:flex w-full items-center justify-center gap-2 h-12 px-5 rounded-full font-extrabold text-sm transition-all active:scale-[0.98]',
            isOutOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : isAdded
              ? 'bg-emerald-600 text-white cursor-pointer'
              : 'bg-[#0F172A] hover:bg-[#001754] text-white cursor-pointer shadow-xs'
          )}
        >
          {isAdded ? <Check className="h-4 w-4" strokeWidth={1.5}/> : <ShoppingCart className="h-4 w-4 text-[#EB9C53]" strokeWidth={1.5}/>}
          <span>
            {isOutOfStock
              ? 'Agotado en Bodegón'
              : isAdded
              ? '¡Agregado!'
              : 'Agregar al carrito'}
          </span>
        </button>

        <button
          type="button"
          onClick={onDirectBuy}
          disabled={isOutOfStock}
          className={cn(
            'w-full flex items-center justify-center gap-2 h-11 md:h-11 px-5 rounded-full font-extrabold text-[13px] border transition-all active:scale-[0.98]',
            isOutOfStock
              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
              : 'bg-[#FEF3C7]/60 hover:bg-[#FEF3C7] text-[#8B3E03] border-[#EB9C53]/70 cursor-pointer'
          )}
        >
          <Zap className="h-4 w-4 text-[#D99B38]" strokeWidth={1.5}/>
          <span>{isOutOfStock ? 'Sin Existencias' : 'Comprar ahora directo'}</span>
        </button>
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" strokeWidth={1.75} />
          <span>Métodos de pago aceptados</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {paymentMethods.map((method) => (
            <span
              key={method}
              className="rounded-full bg-[#F7F8FA] border border-slate-200/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-700"
            >
              {method}
            </span>
          ))}
        </div>
      </div>

      {/* Barra fija inferior en móvil sobre BottomNav para agregar con 1 toque */}
      <div className="md:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0 tabular-nums">
          <p className="text-base font-black text-slate-900 leading-none">{totalUsdFormatted}</p>
          <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">{totalVesFormatted}</p>
        </div>

        <button
          type="button"
          onClick={onAddToCart}
          disabled={isOutOfStock}
          className={cn(
            'flex-1 min-h-[44px] h-11 flex items-center justify-center gap-2 px-4 rounded-full font-extrabold text-sm transition-all active:scale-[0.98]',
            isOutOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : isAdded
              ? 'bg-emerald-600 text-white'
              : 'bg-[#0F172A] text-white shadow-sm'
          )}
        >
          {isAdded ? <Check className="h-4 w-4" strokeWidth={1.5}/> : <ShoppingCart className="h-4 w-4 text-[#EB9C53]" strokeWidth={1.5}/>}
          <span>{isOutOfStock ? 'Agotado' : isAdded ? '¡Agregado!' : 'Agregar'}</span>
        </button>
      </div>
    </div>
  );
}

