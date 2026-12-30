'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product, PurchaseMode } from '@/types';
import { DEFAULT_BCV_RATE, formatPrices } from '@/lib/currency';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useBcvStore } from '@/store/useBcvStore';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { IMAGE_FALLBACKS, resolveOfficialLogo } from '@/constants/config';
import {
  canBuyBox,
  canBuyUnit,
  getDefaultPurchaseMode,
  getEffectivePriceUsd,
  getMaxAllowedQuantity,
  getUnitsPerPurchaseMode,
  hasValidPrice,
} from '@/lib/inventory';
import { ProductPurchaseControls } from './ProductPurchaseControls';
import { ProductOverlayBadge, ProductStockStatus } from './ProductStockBadge';
import { ProductCardTopActions } from './ProductCardTopActions';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  className?: string;
  isCompact?: boolean;
  staggerIndex?: number;
}

export function ProductCard({ product, className, isCompact = false, staggerIndex }: ProductCardProps) {
  const storeConfig = useStoreConfigStore((state) => state.config);
  const cmsLogo = resolveOfficialLogo(storeConfig?.logo_url);

  const rawImage = product.images?.[0];
  const isNoImage =
    !rawImage || rawImage === IMAGE_FALLBACKS.product || rawImage.includes('logo');
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [mode, setMode] = useState<PurchaseMode>(() => getDefaultPurchaseMode(product));

  const hasError = Boolean(rawImage && failedSrc === rawImage);
  const displaySrc = hasError
    ? IMAGE_FALLBACKS.product
    : isNoImage
    ? cmsLogo
    : rawImage;

  const isHydrated = useIsHydrated();
  const rawCartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const rawIsFav = useWishlistStore((state) => state.items.some((i) => i.id === product.id));
  const toggleFavorite = useWishlistStore((state) => state.toggleFavorite);
  const rawBcvRate = useBcvStore((state) => state.rateInfo.rate);

  const cartItems = isHydrated ? rawCartItems : [];
  const isFav = isHydrated ? rawIsFav : false;
  const bcvRate = isHydrated ? rawBcvRate : DEFAULT_BCV_RATE;

  const unitsPerBox = getUnitsPerPurchaseMode(product, 'caja');
  const activePriceUsd = getEffectivePriceUsd(product, mode);
  const unitPriceValid = canBuyUnit(product);
  const boxPriceValid = canBuyBox(product);
  const activePriceValid =
    hasValidPrice(product, mode) &&
    (mode === 'unidad' ? unitPriceValid : boxPriceValid);
  const hideZeroOptions = storeConfig?.comportamiento_precio_cero === 'hide';
  const prices = formatPrices(activePriceUsd, bcvRate);
  const hasDiscount = Boolean(
    activePriceValid &&
      product.originalPriceUsd &&
      product.originalPriceUsd > product.priceUsd
  );

  const otherCartItems = cartItems.filter(
    (i) => !(i.product.id === product.id && (i.purchaseMode || 'unidad') === mode)
  );
  const maxForCurrentMode = getMaxAllowedQuantity(product, mode, otherCartItems);
  const maxForBox = getMaxAllowedQuantity(product, 'caja', otherCartItems);
  const boxAvailable = boxPriceValid && (maxForBox > 0 || Boolean(product.allowBackorder));

  const currentCartItem = cartItems.find(
    (i) => i.product.id === product.id && (i.purchaseMode || 'unidad') === mode
  );
  const inCartQty = currentCartItem ? currentCartItem.quantity : 0;
  const canAddMore = Boolean(
    activePriceValid &&
      (product.inStock || product.allowBackorder) &&
      (product.allowBackorder || (maxForCurrentMode > 0 && inCartQty < maxForCurrentMode))
  );

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canAddMore) return;
    const res = addItem(product, 1, mode, false);
    if (res.added) {
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 1000);
    }
  };

  const productHref = `/producto/${product.id}${product.codGrupo ? `?grupo=${product.codGrupo}` : ''}`;

  return (
    <article
      style={
        staggerIndex !== undefined
          ? { animationDelay: `${Math.min(staggerIndex, 7) * 45}ms` }
          : undefined
      }
      className={cn(
        'group relative flex flex-col justify-between min-w-0 max-w-full overflow-hidden rounded-2xl bg-white border border-slate-100 sm:border-slate-200 p-2.5 sm:p-4 shadow-sm transition-all duration-200 hover:border-catador-blue hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]',
        staggerIndex !== undefined && 'animate-card-rise',
        className
      )}
    >
      <ProductCardTopActions
        productName={product.name}
        isFav={isFav}
        inCartQty={inCartQty}
        canAddMore={canAddMore}
        hasValidPrice={activePriceValid}
        isAdded={isAdded}
        onToggleFavorite={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(product);
        }}
        onQuickAdd={handleAddToCart}
      />

      {/* Escenario Fotográfico Armonizado con Blend para Botellas sin Parche Gris */}
      <Link
        href={productHref}
        className={cn(
          'relative w-full overflow-hidden rounded-xl bg-white flex items-center justify-center p-2.5 sm:p-5 mb-2',
          isCompact ? 'h-32 sm:h-40' : 'h-36 sm:h-48'
        )}
      >
        <Image
          src={displaySrc}
          alt={product.name}
          fill
          unoptimized={hasError || displaySrc.includes('supabase.co')}
          quality={75}
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 20vw"
          className={cn(
            'object-contain transition-transform duration-200 ease-out p-2.5 sm:p-3.5 mix-blend-multiply contrast-[1.08] brightness-[1.05]',
            isNoImage || hasError ? 'p-6 sm:p-8 opacity-80' : 'group-hover:scale-105'
          )}
          onError={() => setFailedSrc(rawImage ?? null)}
          loading="lazy"
        />

        <ProductOverlayBadge
          hasDiscount={hasDiscount}
          discountPercentage={product.discountPercentage}
          isDealOfTheDay={product.isDealOfTheDay}
          inStock={product.inStock}
          allowBackorder={product.allowBackorder}
          saleMode={product.saleMode}
          unitsPerBox={unitsPerBox}
        />
      </Link>

      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1.5 min-h-[20px] sm:min-h-[22px]">
          <span className="hidden sm:inline text-xs font-bold text-slate-500 truncate min-w-0">
            {product.brand || product.category}
          </span>
          <ProductStockStatus
            stockQuantity={product.stockQuantity}
            allowBackorder={product.allowBackorder}
          />
        </div>

        <Link href={productHref}>
          <h3
            className="h-[36px] sm:h-[42px] text-[13px] sm:text-sm font-bold sm:font-extrabold text-slate-900 line-clamp-2 mt-0.5 sm:mt-1 leading-tight group-hover:text-catador-blue transition-colors break-words"
            title={product.name}
          >
            {product.name}
          </h3>
        </Link>

        <ProductPurchaseControls
          product={product}
          mode={mode}
          onModeChange={setMode}
          unitsPerBox={unitsPerBox}
          boxAvailable={boxAvailable}
          unitPriceValid={unitPriceValid}
          boxPriceValid={boxPriceValid}
          activePriceValid={activePriceValid}
          hideZeroOptions={hideZeroOptions}
          isCompact={isCompact}
          prices={prices}
          hasDiscount={hasDiscount}
          inCartQty={inCartQty}
          canAddMore={canAddMore}
          onUpdateQuantity={(qty) => updateQuantity(product.id, qty, mode)}
        />
      </div>
    </article>
  );
}
