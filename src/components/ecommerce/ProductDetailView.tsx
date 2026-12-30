'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Product, PurchaseMode } from '@/types';
import { DEFAULT_BCV_RATE, formatPrices, splitUsdParts } from '@/lib/currency';
import { useIsHydrated } from '@/hooks/useIsHydrated';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useBcvStore } from '@/store/useBcvStore';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { useStoreSchedule } from '@/hooks/useStoreSchedule';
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
import { ProductDetailGallery } from './ProductDetailGallery';
import { ProductPresentationSelector } from './ProductPresentationSelector';
import { ProductDetailSpecsTable } from './ProductDetailSpecsTable';
import { ProductDetailBuyBox } from './ProductDetailBuyBox';
import { ProductMobileStickyBar } from './ProductMobileStickyBar';
import { ProductDetailExtraSection } from './ProductDetailExtraSection';
import { ProductStockStatus } from './ProductStockBadge';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts?: Product[];
}

export function ProductDetailView({ product, relatedProducts = [] }: ProductDetailViewProps) {
  const router = useRouter();
  const storeConfig = useStoreConfigStore((state) => state.config);
  const schedule = useStoreSchedule();
  const cmsLogo = resolveOfficialLogo(storeConfig?.logo_url);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [hasError, setHasError] = useState<boolean>(false);
  const [mode, setMode] = useState<PurchaseMode>(() => getDefaultPurchaseMode(product));
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const rawImage = selectedImage || product.images?.[0];
  const isNoImage = !rawImage || rawImage === IMAGE_FALLBACKS.product || rawImage.includes('logo');
  const activeImage = isNoImage || hasError ? cmsLogo : rawImage;

  const isHydrated = useIsHydrated();
  const rawCartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const rawIsFav = useWishlistStore((state) => state.items.some((i) => i.id === product.id));
  const toggleFavorite = useWishlistStore((state) => state.toggleFavorite);
  const rawBcvRate = useBcvStore((state) => state.rateInfo.rate);

  const cartItems = isHydrated ? rawCartItems : [];
  const isFav = isHydrated ? rawIsFav : false;
  const bcvRate = isHydrated ? rawBcvRate : DEFAULT_BCV_RATE;

  const unitsPerBox = getUnitsPerPurchaseMode(product, 'caja');
  const unitPriceUsd = getEffectivePriceUsd(product, 'unidad');
  const boxPriceUsd = getEffectivePriceUsd(product, 'caja');
  const hasUnitPrice = unitPriceUsd > 0;
  const hasBoxPrice = boxPriceUsd > 0;
  const hideZeroOptions = storeConfig?.comportamiento_precio_cero === 'hide';
  const unitPrices = formatPrices(unitPriceUsd, bcvRate);
  const boxPrices = formatPrices(boxPriceUsd, bcvRate);
  const activePriceUsd = getEffectivePriceUsd(product, mode);
  const hasActivePrice =
    hasValidPrice(product, mode) &&
    (mode === 'unidad' ? canBuyUnit(product) : canBuyBox(product));
  const totalSelectionPrices = formatPrices(activePriceUsd * quantity, bcvRate);

  const otherCartItems = cartItems.filter(
    (i) => !(i.product.id === product.id && (i.purchaseMode || 'unidad') === mode)
  );
  const maxUnitsAllowed = getMaxAllowedQuantity(product, 'unidad', otherCartItems);
  const maxBoxesAllowed = getMaxAllowedQuantity(product, 'caja', otherCartItems);
  const currentMax = mode === 'caja' ? maxBoxesAllowed : maxUnitsAllowed;
  const isUnavailable =
    !hasActivePrice || (!product.allowBackorder && (!product.inStock || currentMax <= 0));
  const safeQuantity =
    currentMax > 0
      ? Math.min(quantity, currentMax)
      : product.allowBackorder && hasActivePrice
      ? Math.max(1, quantity)
      : 0;

  const handleModeSwitch = (nextMode: PurchaseMode) => {
    setMode(nextMode);
    setQuantity(1);
    setFeedbackMsg(null);
  };

  const handleAddToCart = () => {
    if (isUnavailable) return;
    const res = addItem(product, safeQuantity, mode, true);
    if (res.added) {
      setIsAdded(true);
      setFeedbackMsg(res.message || null);
      setTimeout(() => setIsAdded(false), 1500);
    } else if (res.message) {
      setFeedbackMsg(res.message);
    }
  };

  const handleDirectBuy = () => {
    if (isUnavailable) return;
    const res = addItem(product, safeQuantity, mode, false);
    if (res.added) router.push('/checkout');
    else if (res.message) setFeedbackMsg(res.message);
  };

  const handleShare = () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = `🍷 *${product.name}*\n💰 ${totalSelectionPrices.usdFormatted} (${totalSelectionPrices.vesFormatted})\n📦 EL CATADOR. Barinas: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const categoryBadge =
    product.brand && !product.category.toUpperCase().includes(product.brand.toUpperCase())
      ? `${product.brand} · ${product.category}`
      : product.category;
  const priceContextLabel =
    safeQuantity > 1
      ? `Total por ${safeQuantity} ${mode === 'caja' ? 'cajas' : 'und'}`
      : mode === 'caja'
      ? `${product.boxUnitLabel || 'Caja'} cerrado (${unitsPerBox} und)`
      : 'Precio por unidad';
  const { intPart, decPart } = splitUsdParts(totalSelectionPrices.usdFormatted);

  return (
    <div className="space-y-4 sm:space-y-8 min-w-0 max-w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        {/* Columna 1: Galería con miniaturas */}
        <div className="lg:col-span-4 min-w-0">
          <ProductDetailGallery
            name={product.name}
            images={product.images}
            activeImage={activeImage}
            selectedImage={selectedImage}
            cmsLogo={cmsLogo}
            discountPercentage={product.discountPercentage}
            isFav={isFav}
            onSelectImage={(img) => { setSelectedImage(img); setHasError(false); }}
            onToggleFavorite={() => toggleFavorite(product)}
            onShare={handleShare}
            onImageError={() => setHasError(true)}
          />
        </div>

        {/* Columna 2: Bloque principal de compra y specs en desktop */}
        <section className="lg:col-span-4 rounded-2xl bg-white border border-slate-100 sm:border-slate-200 p-4 sm:p-6 space-y-4 min-w-0 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#F7F8FA] border border-slate-200/80 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-slate-700 truncate">
              {categoryBadge}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight break-words">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              {product.inStock ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold tabular-nums">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" strokeWidth={1.5}/>
                  <span>{product.stockQuantity} {product.unit.toLowerCase()}s en Barinas</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold">
                  <XCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" strokeWidth={1.5}/>
                  <span>Agotado temporalmente</span>
                </div>
              )}
              {product.stockQuantity > 0 && product.stockQuantity <= 5 && (
                <ProductStockStatus
                  stockQuantity={product.stockQuantity}
                  allowBackorder={product.allowBackorder}
                />
              )}
            </div>
          </div>

          {/* Precio dual prominente para móvil (< 768px) */}
          <div className="md:hidden rounded-xl bg-[#F7F8FA] border border-slate-200/80 px-3.5 py-3 space-y-0.5 tabular-nums">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
              {priceContextLabel}
            </span>
            {hasActivePrice ? (
              <>
                <p className="inline-flex items-start text-3xl font-black text-[#0F172A] tracking-tight leading-none">
                  <span className="text-[0.58em] font-extrabold mr-0.5 mt-[0.12em]">$</span>
                  <span>{intPart}</span>
                  <span className="text-[0.55em] font-extrabold ml-0.5 mt-[0.12em]">.{decPart}</span>
                </p>
                <p className="text-sm font-extrabold text-slate-600">
                  {totalSelectionPrices.vesFormatted} <span className="text-slate-500 font-bold">BCV</span>
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-black text-slate-700">No disponible</p>
                <p className="text-xs font-bold text-slate-500">Sin precio configurado en catálogo</p>
              </>
            )}
          </div>

          <ProductPresentationSelector
            product={product}
            mode={mode}
            unitsPerBox={unitsPerBox}
            maxBoxesAllowed={maxBoxesAllowed}
            hasUnitPrice={hasUnitPrice}
            hasBoxPrice={hasBoxPrice}
            hideZeroOptions={hideZeroOptions}
            unitPriceFormatted={unitPrices.usdFormatted}
            boxPriceFormatted={boxPrices.usdFormatted}
            onModeSwitch={handleModeSwitch}
          />

          <div className="hidden md:block">
            <ProductDetailSpecsTable product={product} mode={mode} unitsPerBox={unitsPerBox} />
          </div>
        </section>

        {/* Columna 3: Buy Box completa para Tablet/Desktop (>= 768px) */}
        <aside className="hidden md:block lg:col-span-4 lg:sticky lg:top-28 min-w-0">
          <ProductDetailBuyBox
            mode={mode}
            unitsPerBox={unitsPerBox}
            safeQuantity={safeQuantity}
            currentMax={currentMax}
            allowBackorder={product.allowBackorder}
            hasActivePrice={hasActivePrice}
            isOutOfStock={isUnavailable}
            isAdded={isAdded}
            feedbackMsg={feedbackMsg}
            priceContextLabel={priceContextLabel}
            totalUsdFormatted={totalSelectionPrices.usdFormatted}
            totalVesFormatted={totalSelectionPrices.vesFormatted}
            transferActive={storeConfig?.transferencia_activa !== false}
            purchasesPaused={schedule.purchasesDisabledByAdmin}
            onQuantityChange={setQuantity}
            onAddToCart={handleAddToCart}
            onDirectBuy={handleDirectBuy}
          />
        </aside>
      </div>

      <ProductDetailExtraSection
        product={product}
        mode={mode}
        unitsPerBox={unitsPerBox}
        transferActive={storeConfig?.transferencia_activa !== false}
        relatedProducts={relatedProducts}
      />

      <ProductMobileStickyBar
        safeQuantity={safeQuantity}
        currentMax={currentMax}
        allowBackorder={product.allowBackorder}
        hasActivePrice={hasActivePrice}
        isOutOfStock={isUnavailable}
        isAdded={isAdded}
        purchasesPaused={schedule.purchasesDisabledByAdmin}
        onQuantityChange={setQuantity}
        onAddToCart={handleAddToCart}
        onDirectBuy={handleDirectBuy}
      />
    </div>
  );
}
