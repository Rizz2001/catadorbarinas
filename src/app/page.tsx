import type { Metadata } from 'next';
import {
  HeroBanner,
  TrustValueBar,
  PromoBannersGrid,
  FeaturedDealsBox,
  WeeklyTrendsBento,
  LiveCatalogSection,
  AlliedBrandsSection,
  HomeLocalSeoSection,
} from '@/components/ecommerce';
import { ScrollReveal } from '@/components/ui';
import { deriveStarProduct } from '@/services/productService';
import {
  fetchGruposInv,
  fetchSubgruposInv,
  fetchHomeCuratedSections,
} from '@/services/foxdata.service';
import { buildHomeCmsPayload } from '@/adapters';
import {
  getAllBannersServer,
  getQuickCategoriesServer,
  getStoreConfigServer,
  getAlliedBrandsServer,
  getFaqItemsServer,
} from '@/services/cms.server';
import { fetchBcvRateFromDolarApi } from '@/services/bcv.service';
import { resolveOfficialLogo } from '@/constants/config';
import {
  buildCatalogItemListJsonLd,
  buildFaqJsonLd,
  LOCAL_SEO_DEFAULTS,
  truncateMeta,
} from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = {
  title: truncateMeta(LOCAL_SEO_DEFAULTS.title, 60),
  description: truncateMeta(LOCAL_SEO_DEFAULTS.description, 155),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: truncateMeta(LOCAL_SEO_DEFAULTS.title, 60),
    description: LOCAL_SEO_DEFAULTS.ogDescription,
    url: '/',
  },
};

export default async function HomePage() {
  const [
    curatedHome,
    groups,
    initialSubgroups,
    allBanners,
    quickCategories,
    storeConfig,
    alliedBrands,
    faqs,
    bcvInfo,
  ] = await Promise.all([
    fetchHomeCuratedSections(),
    fetchGruposInv(),
    fetchSubgruposInv('01'),
    getAllBannersServer(false),
    getQuickCategoriesServer(),
    getStoreConfigServer(),
    getAlliedBrandsServer(),
    getFaqItemsServer(true),
    fetchBcvRateFromDolarApi(),
  ]);

  const banners = allBanners.filter((b) => b.activo !== false);
  const allProducts = curatedHome.allPool;
  const featuredDeals = curatedHome.dealsProducts;
  const weeklyTrends = curatedHome.trendsProducts;
  const starProduct = deriveStarProduct(allProducts);
  const leanInitialProducts = allProducts.slice(0, 40);
  const heroBanner = allBanners.find((b) => b.tipo === 'hero') || null;
  const cmsSections = buildHomeCmsPayload(storeConfig, quickCategories);
  const resolvedBcvRate =
    storeConfig?.bcv_usar_manual && typeof storeConfig?.bcv_tasa_manual === 'number' && storeConfig.bcv_tasa_manual > 0
      ? storeConfig.bcv_tasa_manual
      : bcvInfo.rate;
  const resolvedLogo = resolveOfficialLogo(storeConfig?.logo_url);
  const resolvedBentoCards =
    storeConfig?.bento_cards && storeConfig.bento_cards.length > 0
      ? storeConfig.bento_cards
      : cmsSections.bentoCards;

  // Armamos la lista de 3 a 5 productos destacados/ofertas para el carrusel del Hero
  const heroCarouselCandidates = [
    ...(starProduct ? [starProduct] : []),
    ...featuredDeals,
    ...weeklyTrends,
  ];
  const seenHeroIds = new Set<string>();
  const heroProducts = heroCarouselCandidates
    .filter((p) => {
      if (!p || seenHeroIds.has(p.id)) return false;
      seenHeroIds.add(p.id);
      return p.inStock || p.allowBackorder;
    })
    .sort((a, b) => {
      const aHasPhoto = a.images?.[0] && !a.images[0].includes('logo') ? 1 : 0;
      const bHasPhoto = b.images?.[0] && !b.images[0].includes('logo') ? 1 : 0;
      return bHasPhoto - aHasPhoto;
    })
    .slice(0, 5);

  const faqJsonLd = buildFaqJsonLd(faqs);
  const itemListJsonLd = buildCatalogItemListJsonLd(
    featuredDeals.length > 0 ? featuredDeals : leanInitialProducts
  );

  return (
    <main className="container mx-auto max-w-7xl px-3 sm:px-4 py-3 sm:py-7 space-y-6 sm:space-y-9 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      {/* 1. Hero Banner Principal + 4 Bento Cards + Píldoras de Categorías Rápidas */}
      <HeroBanner
        initialBanner={heroBanner}
        initialQuickCategories={cmsSections.quickCategories}
        bentoCards={resolvedBentoCards}
        starProduct={starProduct}
        heroProducts={heroProducts}
        bcvRate={resolvedBcvRate}
        cmsLogo={resolvedLogo}
      />

      {/* 2. Selección del Catador · Por Unidad o Caja */}
      <ScrollReveal>
        <WeeklyTrendsBento products={weeklyTrends} config={cmsSections.weeklyTrends} />
      </ScrollReveal>

      {/* 3. Ofertas Destacadas del Día con Contador Regresivo Tabular */}
      <ScrollReveal delayMs={40}>
        <div id="ofertas" className="scroll-mt-44">
          <FeaturedDealsBox products={featuredDeals} campaign={cmsSections.flashSaleCampaign} />
        </div>
      </ScrollReveal>

      {/* 4. Colecciones Destacadas del Bodegón (Editables en CMS) */}
      <ScrollReveal delayMs={40}>
        <PromoBannersGrid banners={banners} />
      </ScrollReveal>

      {/* 5. Banda Arquitectónica de Garantías y Métricas */}
      <ScrollReveal delayMs={40}>
        <TrustValueBar
          badges={cmsSections.trustBadges}
          active={storeConfig?.seccion_confianza_activa}
        />
      </ScrollReveal>

      {/* 6. Empresas y Marcas Aliadas Comerciales */}
      {storeConfig?.seccion_aliados_activa !== false && (
        <ScrollReveal delayMs={40}>
          <AlliedBrandsSection
            brands={alliedBrands}
            title={storeConfig?.seccion_aliados_titulo}
          />
        </ScrollReveal>
      )}

      {/* 7. Catálogo en Vivo */}
      <ScrollReveal delayMs={40}>
        <LiveCatalogSection
          groups={groups}
          initialSubgroups={initialSubgroups}
          initialProducts={leanInitialProducts}
          initialTotalCount={allProducts.length}
          initialInStockCount={allProducts.filter((p) => p.inStock || p.allowBackorder).length}
          customTitle={storeConfig?.catalogo_titulo}
          customSubtitle={storeConfig?.catalogo_subtitulo}
        />
      </ScrollReveal>

      {/* 8. Cobertura Local Barinas + Preguntas Frecuentes (FAQPage SEO) */}
      <ScrollReveal delayMs={40}>
        <HomeLocalSeoSection faqs={faqs} storeConfig={storeConfig} />
      </ScrollReveal>
    </main>
  );
}
