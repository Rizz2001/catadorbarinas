'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { BentoCardNode, Product } from '@/types';
import { useCountdown } from '@/hooks/useCountdown';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { useBcvStore } from '@/store/useBcvStore';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { DEFAULT_BCV_RATE } from '@/lib/currency';
import { resolveOfficialLogo } from '@/constants/config';
import { MobileScrollDots } from '@/components/ui';
import { HeroFeaturedBento } from './HeroFeaturedBento';
import {
  DeliveryActionBentoCard,
  GenericLinkBentoCard,
  OffersCountdownBentoCard,
} from './HeroBentoActionCards';

interface HeroBentoCardsProps {
  cards: BentoCardNode[];
  slides: Product[];
  initialBcvRate?: number;
  initialCmsLogo?: string;
  withHeroOverlap?: boolean;
}

export function HeroBentoCards({
  cards,
  slides,
  initialBcvRate = DEFAULT_BCV_RATE,
  initialCmsLogo,
  withHeroOverlap = true,
}: HeroBentoCardsProps) {
  const hydrated = useIsHydrated();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const clientBcvRate = useBcvStore((state) => state.rateInfo?.rate);
  const storeConfig = useStoreConfigStore((state) => state.config);
  const effectiveBcvRate = hydrated && clientBcvRate ? clientBcvRate : initialBcvRate;
  const effectiveCmsLogo =
    (hydrated ? storeConfig?.logo_url : undefined) ||
    initialCmsLogo ||
    resolveOfficialLogo(undefined);

  const normalizedSlides = useMemo(() => slides.slice(0, 5), [slides]);

  useEffect(() => {
    if (normalizedSlides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % normalizedSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [normalizedSlides.length, isPaused]);

  const countdownCard = cards.find((c) => c.kind === 'offers_countdown');
  const timeLeft = useCountdown(countdownCard?.endsAt || '');
  const maxDiscountPct = normalizedSlides.reduce(
    (max, item) => Math.max(max, Number(item.discountPercentage || 0)),
    0
  );

  const visibleCards = cards
    .filter((card) => card.active !== false)
    .sort((a, b) => a.order - b.order);

  if (visibleCards.length === 0) return null;

  return (
    <div
      className={
        withHeroOverlap
          ? 'relative z-20 mt-3 sm:-mt-8 lg:-mt-10 px-0 sm:px-5'
          : 'relative z-20 px-0'
      }
    >
      <div
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-1 scrollbar-none md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-3.5 md:pb-0"
      >
        {visibleCards.map((card) => {
          if (card.kind === 'featured_product') {
            return (
              <HeroFeaturedBento
                key={card.id}
                label={card.title}
                slides={normalizedSlides}
                activeIndex={activeIndex}
                onPrevSlide={() =>
                  setActiveIndex((prev) => (prev - 1 + normalizedSlides.length) % normalizedSlides.length)
                }
                onNextSlide={() =>
                  setActiveIndex((prev) => (prev + 1) % normalizedSlides.length)
                }
                bcvRate={effectiveBcvRate}
                cmsLogo={effectiveCmsLogo}
                onPauseChange={setIsPaused}
              />
            );
          }

          if (card.kind === 'offers_countdown') {
            return (
              <OffersCountdownBentoCard
                key={card.id}
                card={card}
                hydrated={hydrated}
                timeLeft={timeLeft}
                maxDiscountPct={maxDiscountPct}
              />
            );
          }

          if (card.kind === 'delivery_action') {
            return <DeliveryActionBentoCard key={card.id} card={card} />;
          }

          return <GenericLinkBentoCard key={card.id} card={card} />;
        })}
      </div>

      <MobileScrollDots
        scrollRef={scrollRef}
        itemCount={visibleCards.length}
        hiddenAbove="md"
        hintLabel="Desliza"
      />
    </div>
  );
}
