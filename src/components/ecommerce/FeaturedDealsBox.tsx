'use client';

import { FlashSaleCampaign, Product } from '@/types';
import { ProductCard } from './ProductCard';
import { useCountdown } from '@/hooks/useCountdown';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { useUiStore } from '@/store/useUiStore';

interface FeaturedDealsBoxProps {
  products: Product[];
  campaign: FlashSaleCampaign;
}

export function FeaturedDealsBox({ products, campaign }: FeaturedDealsBoxProps) {
  const isMounted = useIsHydrated();
  const rawShowOutOfStock = useUiStore((state) => state.showOutOfStock);
  const includeOutOfStock = isMounted ? rawShowOutOfStock : false;
  const timeLeft = useCountdown(campaign.endsAt);

  const visibleDeals = includeOutOfStock
    ? products
    : products.filter((p) => p.inStock || p.allowBackorder);

  if (!campaign.active || !visibleDeals || visibleDeals.length === 0) return null;

  return (
    <section className="rounded-2xl sm:rounded-3xl border border-slate-100 sm:border-slate-200/90 bg-white p-3.5 sm:p-6 shadow-sm min-w-0 max-w-full overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 pb-3 sm:pb-4 mb-3.5 sm:mb-5 border-b border-slate-100">
        <div className="min-w-0 space-y-1">
          {campaign.badgeText && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#EB9C53]/60 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8B3E03]">
              <span className="h-2 w-2 rounded-full bg-[#D99B38] animate-pulse" />
              <span>{campaign.badgeText}</span>
            </span>
          )}
          <h2 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
            {campaign.title}
          </h2>
          {campaign.subtitle && (
            <p className="hidden sm:block text-sm text-slate-500">{campaign.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[13px] font-bold text-slate-700">{campaign.countdownLabel}</span>
          <div
            className="flex items-center gap-1 tabular-nums text-xs sm:text-sm font-black"
            suppressHydrationWarning
          >
            <span
              className="bg-catador-amber-soft border border-catador-amber-oak/70 text-[#8B3E03] px-2 py-1 rounded-lg min-w-[34px] text-center"
              suppressHydrationWarning
            >
              {isMounted ? String(timeLeft.hours).padStart(2, '0') : '12'}h
            </span>
            <span className="text-catador-amber-dark font-black">:</span>
            <span
              className="bg-catador-amber-soft border border-catador-amber-oak/70 text-[#8B3E03] px-2 py-1 rounded-lg min-w-[34px] text-center"
              suppressHydrationWarning
            >
              {isMounted ? String(timeLeft.minutes).padStart(2, '0') : '00'}m
            </span>
            <span className="text-catador-amber-dark font-black">:</span>
            <span
              className="bg-catador-amber-soft border border-catador-amber-oak/70 text-[#8B3E03] px-2 py-1 rounded-lg min-w-[34px] text-center"
              suppressHydrationWarning
            >
              {isMounted ? String(timeLeft.seconds).padStart(2, '0') : '00'}s
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {visibleDeals.slice(0, campaign.maxItems || 4).map((product, idx) => (
          <ProductCard key={product.id} product={product} staggerIndex={idx} />
        ))}
      </div>
    </section>
  );
}
