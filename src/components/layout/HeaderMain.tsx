'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, RefreshCw, Menu, Search } from 'lucide-react';
import { useCartTotals } from '@/hooks/useCartTotals';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useBcvStore } from '@/store/useBcvStore';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { HeaderSearch } from './HeaderSearch';
import { HeaderSearchTrends } from './HeaderSearchTrends';
import { MobileCategoriesDrawer } from './MobileCategoriesDrawer';
import { UserNavMenu } from '@/components/auth';
import { OFFICIAL_LOGO_ALT, resolveOfficialLogo } from '@/constants/config';
import { cn } from '@/lib/utils';

export function HeaderMain() {
  const hydrated = useIsHydrated();
  const totals = useCartTotals();
  const rawFavCount = useWishlistStore((state) => state.items.length);
  const favCount = hydrated ? rawFavCount : 0;
  const { rateInfo, fetchRate, isLoading } = useBcvStore();
  const storeConfig = useStoreConfigStore((state) => state.config);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    fetchRate();
  }, [fetchRate]);

  const formattedRate = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rateInfo.rate);

  const logoUrl = resolveOfficialLogo(storeConfig?.logo_url);
  const calibratedHeight = Math.min(56, Math.max(36, storeConfig?.logo_alto_px || 48));
  const calibratedWidth = Math.round(calibratedHeight * 1.15);

  const focusMobileSearch = () => {
    const input = document.getElementById('mobile-header-search') as HTMLInputElement | null;
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="bg-white py-2 sm:py-3.5 border-b border-slate-200/80">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4 space-y-2 xl:space-y-0">
        {/* Header Móvil (< 768px): [Menú] | [Logo] | [Lupa, Usuario, Carrito] */}
        <div className="flex md:hidden items-center justify-between gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Abrir menú de categorías"
            className="h-10 w-10 rounded-xl flex items-center justify-center text-[#0F172A] hover:bg-[#F7F8FA] border border-slate-200/70 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
          </button>

          <Link href="/" className="flex items-center gap-2 min-w-0 group">
            <div className="relative h-9 w-10 shrink-0 rounded-xl bg-white border border-slate-100 p-0.5 shadow-xs overflow-hidden">
              <Image
                src={logoUrl}
                alt={OFFICIAL_LOGO_ALT}
                fill
                quality={75}
                sizes="48px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-black tracking-tight text-[#0F172A] leading-none truncate">
                {storeConfig?.nombre_tienda || 'EL CATADOR.'}
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#B6683E] mt-0.5 truncate">
                Bodegón Barinas
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={focusMobileSearch}
              aria-label="Buscar productos"
              className="h-9 w-9 rounded-full flex items-center justify-center text-[#0F172A] bg-[#F7F8FA] border border-slate-200/80 hover:border-[#0F172A] transition-colors cursor-pointer shrink-0"
            >
              <Search className="h-4 w-4" strokeWidth={2} />
            </button>

            <UserNavMenu iconOnlyMobile />

            <Link
              href="/carrito"
              aria-label="Ver Carrito de Compras"
              className="relative flex items-center justify-center h-9 w-9 rounded-full bg-[#0F172A] hover:bg-[#001754] text-white transition-colors shrink-0"
            >
              <ShoppingCart className="h-4 w-4 text-white" strokeWidth={1.75} />
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-[#D99B38] text-[10px] font-black text-[#081229] tabular-nums shadow-xs">
                {totals.itemCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Header Tablet / Desktop (>= 768px) */}
        <div className="hidden md:flex items-center justify-between gap-4 lg:gap-5 min-w-0">
          <Link href="/" className="shrink-0 flex items-center gap-1.5 sm:gap-3 min-w-0 group">
            <div
              className="relative shrink-0 rounded-xl bg-white border border-slate-100 p-1 shadow-xs overflow-hidden"
              style={{ height: `${calibratedHeight}px`, width: `${calibratedWidth}px` }}
            >
              <Image
                src={logoUrl}
                alt={OFFICIAL_LOGO_ALT}
                fill
                quality={75}
                sizes="64px"
                className="object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] min-[360px]:text-sm sm:text-xl font-black tracking-tight text-[#0F172A] leading-none group-hover:text-[#001754] transition-colors truncate">
                {storeConfig?.nombre_tienda || 'EL CATADOR.'}
              </span>
              <span className="hidden sm:block text-[11px] font-extrabold uppercase tracking-wider text-[#B6683E] mt-1 truncate">
                Bodegón & Supermercado
              </span>
            </div>
          </Link>

          <div className="hidden xl:flex flex-col flex-1 max-w-2xl min-w-0">
            <HeaderSearch />
            <HeaderSearchTrends />
          </div>

          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fetchRate(true)}
              disabled={isLoading}
              title="Tasa oficial BCV sincronizada en vivo. Clic para actualizar."
              className="md:hidden xl:inline-flex inline-flex items-center gap-1 sm:gap-2 rounded-full bg-gradient-to-r from-[#D99B38] to-[#C88A28] hover:from-[#C88A28] hover:to-[#B6781B] px-2.5 sm:px-3.5 py-1.5 sm:py-2 min-h-[36px] sm:min-h-[40px] text-[11px] min-[360px]:text-xs sm:text-[13px] font-extrabold text-white shadow-xs transition-all cursor-pointer shrink-0 tabular-nums"
            >
              <span>BCV: Bs. {formattedRate}</span>
              <RefreshCw
                className={cn(
                  'h-3 w-3 sm:h-3.5 sm:w-3.5 text-white/90 transition-transform shrink-0',
                  isLoading && 'animate-spin'
                )}
              strokeWidth={1.5}/>
            </button>

            <div className="hidden md:block">
              <UserNavMenu />
            </div>

            <Link
              href="/favoritos"
              className="relative flex items-center justify-center h-9 w-9 sm:h-11 sm:w-11 text-[#0F172A] hover:bg-[#F7F8FA] border border-transparent hover:border-slate-200 transition-colors cursor-pointer rounded-full shrink-0"
              aria-label="Lista de Favoritos"
            >
              <Heart className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={1.5}/>
              {favCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-[#D99B38] text-[10px] font-black text-white tabular-nums">
                  {favCount}
                </span>
              )}
            </Link>

            <Link
              href="/carrito"
              className="hidden md:flex relative items-center gap-2 rounded-full bg-[#0F172A] hover:bg-[#001754] min-h-[44px] px-4 py-2 text-white transition-colors shrink-0 tabular-nums"
              aria-label="Ver Carrito de Compras"
            >
              <ShoppingCart className="h-4 w-4 shrink-0 text-[#EB9C53]" strokeWidth={1.5}/>
              <span className="text-[13px] font-black">
                {totals.itemCount > 0 ? `(${totals.itemCount})` : '(0)'}
              </span>
            </Link>
          </div>
        </div>

        <div className="block xl:hidden w-full">
          <HeaderSearch inputId="mobile-header-search" />
          <div className="hidden md:block">
            <HeaderSearchTrends />
          </div>
        </div>
      </div>

      <MobileCategoriesDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        storeName={storeConfig?.nombre_tienda || 'EL CATADOR.'}
      />
    </div>
  );
}
