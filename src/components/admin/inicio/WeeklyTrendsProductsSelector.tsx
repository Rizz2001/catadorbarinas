'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminProductPickerRow, SegmentedControl, SegmentedControlItem } from '@/components/admin/ui';
import { TrendCategoryTab } from '@/types';
import { useAdminCatalogLookup } from '@/hooks/useAdminCatalogLookup';
import { getDefaultPurchaseMode, getEffectivePriceUsd } from '@/lib/inventory';
import { WeeklyTrendsCatalogBrowser } from './WeeklyTrendsCatalogBrowser';

const TREND_TAB_LABELS: Record<TrendCategoryTab, string> = {
  mas_vendidos: 'Más Vendidos',
  ofertas: 'En Oferta',
  nuevos: 'Novedades',
};

export function WeeklyTrendsProductsSelector() {
  const [viewMode, setViewMode] = useState<'nuevos' | 'all_trends' | 'browse'>('nuevos');
  const {
    selectedGroup,
    setSelectedGroup,
    searchQuery,
    setSearchQuery,
    catalogProducts,
    configs,
    configMap,
    loadingCatalog,
    savingId,
    saveProductCmsRule,
  } = useAdminCatalogLookup({ initialGroup: '01', searchLimit: 60 });

  const nuevosConfigs = useMemo(
    () => configs.filter((c) => c.es_tendencia && c.categoria_tendencia === 'nuevos'),
    [configs]
  );
  const allTrendConfigs = useMemo(() => configs.filter((c) => c.es_tendencia), [configs]);

  const saveTrendProduct = (sku: string, name: string, esTendencia: boolean, tab: TrendCategoryTab) =>
    saveProductCmsRule(
      sku,
      name,
      { es_tendencia: esTendencia, categoria_tendencia: tab },
      esTendencia ? `${name} asignado a «${TREND_TAB_LABELS[tab]}».` : `${name} retirado de Tendencias.`
    );

  const rowsToRender =
    viewMode === 'nuevos' ? nuevosConfigs : viewMode === 'all_trends' ? allTrendConfigs : null;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-black text-slate-900 tracking-tight">Productos en Novedades y Tendencias</h2>
          <p className="text-xs text-slate-500">
            Elige qué botellas o productos aparecen primero en Novedades, Más Vendidos o En Oferta.
          </p>
        </div>

        <SegmentedControl
          label="Filtro de tendencias"
          value={viewMode}
          onChange={(val) => setViewMode(val as 'nuevos' | 'all_trends' | 'browse')}
          size="sm"
        >
          <SegmentedControlItem value="nuevos" label={`Novedades (${nuevosConfigs.length})`} />
          <SegmentedControlItem value="all_trends" label={`Todas (${allTrendConfigs.length})`} />
          <SegmentedControlItem value="browse" label="Explorar Catálogo" />
        </SegmentedControl>
      </div>

      {rowsToRender ? (
        rowsToRender.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center space-y-2">
            <p className="text-xs font-bold text-slate-700">
              Aún no has fijado productos manualmente en esta pestaña (se muestran los más recientes del inventario).
            </p>
            <button
              type="button"
              onClick={() => setViewMode('browse')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Elegir productos del inventario
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {rowsToRender.map((cfg) => {
              const matched = catalogProducts.find((p) => p.id === cfg.cod_articulo.trim());
              return (
                <AdminProductPickerRow
                  key={cfg.cod_articulo}
                  sku={cfg.cod_articulo}
                  name={cfg.nombre_referencia || matched?.name || `Artículo ${cfg.cod_articulo}`}
                  imageUrl={matched?.images[0]}
                  basePriceUsd={
                    matched
                      ? getEffectivePriceUsd(matched, getDefaultPurchaseMode(matched))
                      : undefined
                  }
                  highlighted
                  actions={
                    <>
                      <select
                        value={cfg.categoria_tendencia || 'mas_vendidos'}
                        disabled={savingId === cfg.cod_articulo}
                        onChange={(e) =>
                          void saveTrendProduct(cfg.cod_articulo, cfg.nombre_referencia || cfg.cod_articulo, true, e.target.value as TrendCategoryTab)
                        }
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold text-slate-800"
                      >
                        <option value="nuevos">Novedades</option>
                        <option value="mas_vendidos">Más Vendidos</option>
                        <option value="ofertas">En Oferta</option>
                      </select>

                      <button
                        type="button"
                        disabled={savingId === cfg.cod_articulo}
                        onClick={() =>
                          void saveTrendProduct(cfg.cod_articulo, cfg.nombre_referencia || cfg.cod_articulo, false, cfg.categoria_tendencia || 'nuevos')
                        }
                        title="Quitar de Tendencias"
                        className="h-8 w-8 rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </>
                  }
                />
              );
            })}
          </div>
        )
      ) : (
        <WeeklyTrendsCatalogBrowser
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedGroup={selectedGroup}
          onGroupChange={setSelectedGroup}
          loadingCatalog={loadingCatalog}
          catalogProducts={catalogProducts}
          configMap={configMap}
          savingId={savingId}
          onSaveTrend={saveTrendProduct}
        />
      )}
    </section>
  );
}
