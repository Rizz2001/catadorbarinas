import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Banner, BentoCardNode, CategoryPillNode, Product } from '@/types';
import { convertUsdToVes, DEFAULT_BCV_RATE, formatVes } from '@/lib/currency';
import { buildHeroScrimGradient, resolveHeroDisplay } from '@/lib/hero-config';
import { resolveOfficialLogo } from '@/constants/config';
import { QuickCategoriesStrip } from './QuickCategoriesStrip';
import { HeroBentoCards } from './HeroBentoCards';

interface HeroBannerProps {
  initialBanner?: Banner | null;
  initialQuickCategories?: CategoryPillNode[];
  bentoCards: BentoCardNode[];
  starProduct?: Product;
  heroProducts?: Product[];
  bcvRate?: number;
  cmsLogo?: string;
}

export function HeroBanner({
  initialBanner,
  initialQuickCategories = [],
  bentoCards,
  starProduct,
  heroProducts = [],
  bcvRate = DEFAULT_BCV_RATE,
  cmsLogo,
}: HeroBannerProps) {
  const banner = initialBanner || null;
  const quickCategories = initialQuickCategories;
  const resolvedLogo = resolveOfficialLogo(cmsLogo);
  const slides =
    heroProducts.length > 0 ? heroProducts.slice(0, 5) : starProduct ? [starProduct] : [];

  const hero = resolveHeroDisplay(banner);
  const isHeroVisible = banner?.activo !== false;

  return (
    <div className="space-y-5 sm:space-y-7">
      <div>
        {isHeroVisible && (
          <div
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl px-4 py-6 sm:px-10 sm:pt-11 sm:pb-20 text-white shadow-sm"
            style={{ backgroundColor: hero.heroBgColor }}
          >
            <Image
              src={hero.bgImageUrl}
              alt={`${hero.primaryTitle} ${hero.highlightedTitle}`.trim() || 'Bodegón EL CATADOR. en Barinas'}
              fill
              priority
              fetchPriority="high"
              quality={75}
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover"
              style={{
                objectPosition: hero.objectPosition,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: buildHeroScrimGradient(hero.heroBgColor, hero.overlayOpacity),
              }}
            />
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[520px] rounded-full bg-[#EB9C53]/15 blur-3xl" />

            <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto space-y-3 sm:space-y-3.5">
              <span className="inline-block rounded-full bg-white/10 border border-[#EB9C53]/45 px-3 py-0.5 sm:px-3.5 sm:py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-[#EB9C53]">
                {hero.badgeTexto}
              </span>

              <h1 className="font-sans text-[22px] sm:text-[clamp(1.85rem,4vw,3.1rem)] font-extrabold tracking-[-0.015em] leading-[1.14] uppercase">
                <span className="block text-white">{hero.primaryTitle}</span>
                {hero.highlightedTitle && (
                  <span className="block text-[#EB9C53] mt-1">{hero.highlightedTitle}</span>
                )}
              </h1>

              <p className="hidden sm:block text-base text-slate-300 max-w-2xl leading-relaxed">
                {hero.subtitulo}
              </p>

              {hero.hasPromo && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs sm:text-[13px]">
                  <span className="font-extrabold text-[#EB9C53]">{hero.promoTitulo}</span>
                  {hero.promoPrecio !== null && hero.promoPrecio > 0 && (
                    <span className="font-black text-white tabular-nums">
                      ${hero.promoPrecio.toFixed(2)} (
                      {formatVes(convertUsdToVes(hero.promoPrecio, bcvRate))})
                    </span>
                  )}
                  {hero.promoAhorro && (
                    <span className="hidden sm:inline text-xs font-bold text-[#FEF3C7]">
                      · {hero.promoAhorro}
                    </span>
                  )}
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <Link
                  href={hero.botonUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D99B38] hover:bg-[#C88A28] active:scale-[0.98] text-white min-h-[42px] px-5 sm:px-6 py-2 text-[13px] sm:text-sm font-black transition-all shadow-xs"
                >
                  <span>{hero.botonTexto}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.5}/>
                </Link>
                {hero.secondaryBtnText && (
                  <Link
                    href={hero.secondaryBtnUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-[0.98] border border-white/25 min-h-[42px] px-4 sm:px-5 py-2 text-[13px] sm:text-sm font-extrabold text-white transition-all"
                  >
                    <span>{hero.secondaryBtnText}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        <HeroBentoCards
          cards={bentoCards}
          slides={slides}
          initialBcvRate={bcvRate}
          initialCmsLogo={resolvedLogo}
          withHeroOverlap={isHeroVisible}
        />
      </div>

      <QuickCategoriesStrip categories={quickCategories} />
    </div>
  );
}
