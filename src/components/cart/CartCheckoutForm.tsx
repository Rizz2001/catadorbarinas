'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useCartTotals } from '@/hooks/useCartTotals';
import { useStoreSchedule } from '@/hooks/useStoreSchedule';
import { useAuthSession } from '@/hooks/useAuthSession';
import { StoreClosedBanner } from '@/components/checkout/StoreClosedBanner';
import { CheckoutAuthBottomSheet } from '@/components/checkout/CheckoutAuthBottomSheet';
import { formatUsd, formatVes } from '@/lib/currency';

/**
 * Acción directa hacia Checkout con Auth Bottom Sheet para invitados y aviso de horario operativo (8:00 AM - 8:40 PM).
 */
export function CartCheckoutForm() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const totals = useCartTotals();
  const schedule = useStoreSchedule();
  const { isAuthenticated } = useAuthSession();
  const [showAuthSheet, setShowAuthSheet] = useState(false);

  if (items.length === 0) return null;

  const handleCheckoutClick = () => {
    if (schedule.purchasesDisabledByAdmin) return;
    if (isAuthenticated === false) {
      setShowAuthSheet(true);
      return;
    }
    router.push('/checkout');
  };

  return (
    <>
      <div className="hidden lg:block rounded-2xl border border-gray-100 bg-white shadow-sm p-5 space-y-3">
        <StoreClosedBanner schedule={schedule} compact />
        <button
          type="button"
          disabled={schedule.purchasesDisabledByAdmin}
          onClick={handleCheckoutClick}
          className="w-full min-h-[48px] px-5 rounded-full bg-catador-navy hover:bg-catador-blue disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
        >
          <span>{schedule.purchasesDisabledByAdmin ? 'Compras web pausadas' : 'Ir a pagar'}</span>
          {!schedule.purchasesDisabledByAdmin && <ArrowRight className="h-4 w-4" strokeWidth={2} />}
        </button>
        <p className="text-xs text-slate-500 text-center">
          En el siguiente paso compartirás tu ubicación GPS o retiro en tienda.
        </p>
      </div>

      <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 z-30 lg:hidden bg-white/95 backdrop-blur-md border-t border-gray-100 px-4 py-3 shadow-[0_-6px_24px_-10px_rgba(15,23,42,0.12)] space-y-2">
        <StoreClosedBanner schedule={schedule} compact />
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="min-w-0 tabular-nums">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total</p>
            <p className="text-lg font-black text-slate-900 leading-tight">
              {formatUsd(totals.subtotalUsd)}
            </p>
            <p className="text-xs font-medium text-slate-500 truncate">
              {formatVes(totals.subtotalVes)}
            </p>
          </div>

          <button
            type="button"
            disabled={schedule.purchasesDisabledByAdmin}
            onClick={handleCheckoutClick}
            className="shrink-0 min-h-[44px] px-6 rounded-full bg-catador-navy hover:bg-catador-blue disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98] cursor-pointer"
          >
            <span>{schedule.purchasesDisabledByAdmin ? 'Pausado' : 'Ir a pagar'}</span>
            {!schedule.purchasesDisabledByAdmin && <ArrowRight className="h-4 w-4" strokeWidth={2} />}
          </button>
        </div>
      </div>

      <CheckoutAuthBottomSheet
        isOpen={showAuthSheet}
        onClose={() => setShowAuthSheet(false)}
        itemCount={totals.itemCount}
        subtotalUsd={totals.subtotalUsd}
        subtotalVes={totals.subtotalVes}
      />
    </>
  );
}
