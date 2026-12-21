'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ExternalLink,
  Flame,
  Image as ImageIcon,
  LayoutGrid,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { AdminPageHeader, Tab, TabList } from '@/components/admin/ui';
import { buildHomeCmsPayload } from '@/adapters';
import {
  BentoCardNode,
  FlashSaleCampaign,
  StoreConfig,
  TrustBadgeNode,
  WeeklyTrendsCmsConfig,
} from '@/types';
import { getStoreConfig } from '@/services/cms.service';
import {
  BannersHeroManager,
  BentoCardsManager,
  FlashSaleCampaignManager,
  FlashSaleProductsSelector,
  HomeSectionsAndFooterManager,
  SeasonalEffectManager,
  TrustBadgesManager,
  WeeklyTrendsManager,
  WeeklyTrendsProductsSelector,
} from '@/components/admin';
import {
  HomePortadaGuideStrip,
  type HomeCmsTab,
} from '@/components/admin/inicio/HomePortadaGuideStrip';
import { DEFAULT_STORE_CONFIG } from '@/store/useStoreConfigStore';

function resolveTabParam(raw: string | null): HomeCmsTab {
  if (
    raw === 'banners' ||
    raw === 'nodes' ||
    raw === 'trends' ||
    raw === 'flash' ||
    raw === 'seasonal' ||
    raw === 'sections'
  ) {
    return raw;
  }
  return 'banners';
}

function AdminInicioCmsContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<HomeCmsTab>(() =>
    resolveTabParam(searchParams.get('tab'))
  );
  const [loading, setLoading] = useState(true);
  const [storeConfig, setStoreConfig] = useState<StoreConfig | null>(null);

  const initialPayload = useMemo(() => buildHomeCmsPayload(storeConfig, undefined), [storeConfig]);

  const [bentoCards, setBentoCards] = useState<BentoCardNode[]>(initialPayload.bentoCards);
  const [trustBadges, setTrustBadges] = useState<TrustBadgeNode[]>(initialPayload.trustBadges);
  const [trustActive, setTrustActive] = useState<boolean>(true);
  const [flashCampaign, setFlashCampaign] = useState<FlashSaleCampaign>(initialPayload.flashSaleCampaign);
  const [weeklyTrends, setWeeklyTrends] = useState<WeeklyTrendsCmsConfig>(initialPayload.weeklyTrends);

  useEffect(() => {
    let active = true;
    getStoreConfig()
      .then((cfg) => {
        if (!active) return;
        setStoreConfig(cfg);
        const resolved = buildHomeCmsPayload(cfg, undefined);
        setBentoCards(resolved.bentoCards);
        setTrustBadges(resolved.trustBadges);
        setTrustActive(cfg?.seccion_confianza_activa !== false);
        setFlashCampaign(resolved.flashSaleCampaign);
        setWeeklyTrends(resolved.weeklyTrends);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="p-4 sm:p-6 space-y-5 max-w-6xl animate-pulse">
        <div className="h-16 rounded-2xl bg-white border border-slate-200/80" />
        <div className="h-48 rounded-2xl bg-white border border-slate-200/80" />
      </main>
    );
  }

  return (
    <main className="p-4 sm:p-6 space-y-5 max-w-6xl min-w-0">
      <AdminPageHeader
        section="Portada"
        title="Portada Visual de la Tienda"
        description="Edita en un solo lugar el Banner Hero, Colecciones, Tarjetas Destacadas, Tendencias/Novedades, Ofertas y Footer."
        actions={
          <Link
            href="/"
            className="min-h-[36px] px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Ver Portada en Vivo</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
          </Link>
        }
      />

      <HomePortadaGuideStrip activeTab={activeTab} onSelectTab={setActiveTab} />

      <div className="bg-white rounded-2xl border border-slate-200/80 px-2 sm:px-4 pt-1.5 overflow-x-auto scrollbar-none no-scrollbar">
        <TabList value={activeTab} onChange={(v) => setActiveTab(v as HomeCmsTab)} overflow="scroll" hasDivider={false} className="px-1">
          <Tab value="banners" label="Banner y Colecciones" icon={<ImageIcon className="h-3.5 w-3.5" strokeWidth={1.75} />} />
          <Tab value="nodes" label="Tarjetas y Garantías" icon={<LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.75} />} />
          <Tab value="trends" label="Tendencias y Novedades" icon={<TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />} />
          <Tab value="flash" label="Ofertas del Día" icon={<Flame className="h-3.5 w-3.5" strokeWidth={1.75} />} />
          <Tab value="seasonal" label="Efectos Temporada" icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />} />
          <Tab value="sections" label="Títulos y Footer" icon={<Sliders className="h-3.5 w-3.5" strokeWidth={1.75} />} />
        </TabList>
      </div>

      {activeTab === 'banners' && <BannersHeroManager />}

      {activeTab === 'nodes' && (
        <div className="space-y-5">
          <BentoCardsManager cards={bentoCards} onCardsChange={setBentoCards} onConfigSaved={setStoreConfig} />
          <TrustBadgesManager
            badges={trustBadges}
            active={trustActive}
            onBadgesChange={setTrustBadges}
            onActiveChange={setTrustActive}
            onConfigSaved={setStoreConfig}
          />
        </div>
      )}

      {activeTab === 'trends' && (
        <div className="space-y-5">
          <WeeklyTrendsManager config={weeklyTrends} onChange={setWeeklyTrends} onConfigSaved={setStoreConfig} />
          <WeeklyTrendsProductsSelector />
        </div>
      )}

      {activeTab === 'flash' && (
        <div className="space-y-5">
          <FlashSaleCampaignManager
            campaign={flashCampaign}
            bentoCards={bentoCards}
            onCampaignChange={setFlashCampaign}
            onConfigSaved={setStoreConfig}
          />
          <FlashSaleProductsSelector />
        </div>
      )}

      {activeTab === 'seasonal' && (
        <SeasonalEffectManager initialEffect={storeConfig?.efecto_temporada} onConfigSaved={setStoreConfig} />
      )}

      {activeTab === 'sections' && (
        <HomeSectionsAndFooterManager
          config={storeConfig || DEFAULT_STORE_CONFIG}
          onConfigSaved={setStoreConfig}
        />
      )}
    </main>
  );
}

export default function AdminInicioCmsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Cargando CMS de portada...</div>}>
      <AdminInicioCmsContent />
    </Suspense>
  );
}
