'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useStoreSchedule } from '@/hooks/useStoreSchedule';
import { useAuthSession } from '@/hooks/useAuthSession';
import { StoreClosedBanner } from '@/components/checkout/StoreClosedBanner';
import { CheckoutAuthBottomSheet } from '@/components/checkout/CheckoutAuthBottomSheet';
import { CartPriceSummaryRows } from './CartPriceSummaryRows';

interface CartDrawerFooterProps {
  totals: {
    itemCount: number;
    subtotalUsd: number;
    subtotalVes: number;
    discountUsd: number;
    discountVes: number;
  };
  bcvRate: number;
  onCloseCart: () => void;
}

/**
 * Pie fijo (sticky) del cajón del carrito: muestra costos de productos, aviso de horario si está cerrado y acceso a /checkout.
 */
export function CartDrawerFooter({
  totals,
  bcvRate,
  onCloseCart,
}: CartDrawerFooterProps) {
  const router = useRouter();
  const schedule = useStoreSchedule();
  const { isAuthenticated } = useAuthSession();
  const [showAuthSheet, setShowAuthSheet] = useState(false);

  const handleCheckoutClick = () => {
    if (schedule.purchasesDisabledByAdmin) return;
    if (isAuthenticated === false) {
      setShowAuthSheet(true);
      return;
    }
    onCloseCart();
    router.push('/checkout');
  };

  return (
    <>
      <div className="sticky bottom-0 shrink-0 border-t border-gray-100 bg-white px-4 py-3.5 sm:px-5 sm:py-4 space-y-3 shadow-[0_-6px_24px_-10px_rgba(15,23,42,0.1)]">
        <StoreClosedBanner schedule={schedule} compact />

        <CartPriceSummaryRows
          subtotalUsd={totals.subtotalUsd}
          subtotalVes={totals.subtotalVes}
          bcvRate={bcvRate}
          totalUsd={totals.subtotalUsd}
          totalVes={totals.subtotalVes}
        />

        <button
          type="button"
          disabled={schedule.purchasesDisabledByAdmin}
          onClick={handleCheckoutClick}
          className="w-full min-h-[48px] px-5 rounded-full bg-catador-navy hover:bg-catador-blue disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer"
        >
          <span>{schedule.purchasesDisabledByAdmin ? 'Compras web pausadas' : 'Ir a pagar'}</span>
          {!schedule.purchasesDisabledByAdmin && <ArrowRight className="h-4 w-4" strokeWidth={2} />}
        </button>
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
