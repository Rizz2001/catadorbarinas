'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { Loader2, Package, Plus, Search, Trash2 } from 'lucide-react';
import { SegmentedControl, SegmentedControlItem } from '@/components/admin/ui';
import { useToast } from '@astryxdesign/core/Toast';
import { Product, ProductCmsConfig, TrendCategoryTab } from '@/types';
import { DEFAULT_GROUPS } from '@/constants/fallback-products';
import { IMAGE_FALLBACKS } from '@/constants/config';
import {
  getProductCmsConfigs,
  upsertProductCmsConfig,
  revalidateStorefrontCache,
} from '@/services/cms.service';

const TREND_TAB_LABELS: Record<TrendCategoryTab, string> = {
  mas_vendidos: 'Más Vendidos',
  ofertas: 'En Oferta',
  nuevos: 'Novedades',
};

export function WeeklyTrendsProductsSelector() {
  const showToast = useToast();
  const [viewMode, setViewMode] = useState<'nuevos' | 'all_trends' | 'browse'>('nuevos');
  const [selectedGroup, setSelectedGroup] = useState('01');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [configs, setConfigs] = useState<ProductCmsConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const url =
        searchQuery.trim().length >= 2
          ? `/api/search?q=${encodeURIComponent(searchQuery.trim())}&limit=60&includeHidden=true`
          : `/api/catalog?codGrupo=${selectedGroup}&includeHidden=true`;

      const [res, cmsList] = await Promise.all([fetch(url), getProductCmsConfigs()]);
      const data = await res.json();
      setCatalogProducts((data.products || []) as Product[]);
      setConfigs(cmsList);
    } finally {
      setLoading(false);
    }
  }, [selectedGroup, searchQuery]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const configMap = useMemo(() => {
    const map = new Map<string, ProductCmsConfig>();
    configs.forEach((cfg) => map.set(cfg.cod_articulo.trim(), cfg));
    return map;
  }, [configs]);

  const nuevosConfigs = useMemo(
    () => configs.filter((c) => c.es_tendencia && c.categoria_tendencia === 'nuevos'),
    [configs]
  );
  const allTrendConfigs = useMemo(() => configs.filter((c) => c.es_tendencia), [configs]);

  const saveTrendProduct = async (
    sku: string,
    name: string,
    esTendencia: boolean,
    tab: TrendCategoryTab
  ) => {
    setSavingId(sku);
    try {
      const existing = configMap.get(sku);
      const saved = await upsertProductCmsConfig({
        ...existing,
        cod_articulo: sku,
        nombre_referencia: existing?.nombre_referencia || name,
        modalidad_venta: existing?.modalidad_venta || 'ambos',
        es_tendencia: esTendencia,
        categoria_tendencia: tab,
      });

      setConfigs((prev) => {
        const exists = prev.some((c) => c.cod_articulo.trim() === sku);
        if (!exists) return [saved, ...prev];
        return prev.map((c) => (c.cod_articulo.trim() === sku ? saved : c));
      });
      await revalidateStorefrontCache();
      showToast({
        body: esTendencia
          ? `${name} asignado a «${TREND_TAB_LABELS[tab]}».`
          : `${name} retirado de Tendencias.`,
      });
    } catch (err) {
      showToast({
        body: err instanceof Error ? err.message : 'Error actualizando producto en Tendencias.',
      });
    } finally {
      setSavingId(null);
    }
  };

  const rowsToRender =
    viewMode === 'nuevos'
      ? nuevosConfigs
      : viewMode === 'all_trends'
      ? allTrendConfigs
      : null;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-black text-slate-900 tracking-tight">
            Productos en Novedades y Tendencias
          </h2>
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
          <div className="space-y-2">
            {rowsToRender.map((cfg) => (
              <div
                key={cfg.cod_articulo}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/30 p-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-slate-900 truncate">
                    {cfg.nombre_referencia || `Artículo ${cfg.cod_articulo}`}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">SKU {cfg.cod_articulo}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={cfg.categoria_tendencia || 'mas_vendidos'}
                    disabled={savingId === cfg.cod_articulo}
                    onChange={(e) =>
                      void saveTrendProduct(
                        cfg.cod_articulo,
                        cfg.nombre_referencia || cfg.cod_articulo,
                        true,
                        e.target.value as TrendCategoryTab
                      )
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
                      void saveTrendProduct(
                        cfg.cod_articulo,
                        cfg.nombre_referencia || cfg.cod_articulo,
                        false,
                        cfg.categoria_tendencia || 'nuevos'
                      )
                    }
                    title="Quitar de Tendencias"
                    className="h-8 w-8 rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar botella o producto..."
                className="w-full h-9 rounded-xl border border-slate-200 pl-8 pr-3 text-xs"
              />
            </div>

            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800"
            >
              {DEFAULT_GROUPS.map((g) => (
                <option key={g.CodGrupo} value={g.CodGrupo}>
                  {g.Nombre}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="py-6 flex justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-catador-blue" />
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
              {catalogProducts.map((p) => {
                const cfg = configMap.get(p.id);
                const isTrend = Boolean(cfg?.es_tendencia ?? p.isWeeklyTrend);
                const activeTab = (cfg?.categoria_tendencia ?? p.trendTab ?? 'nuevos') as TrendCategoryTab;

                return (
                  <div
                    key={p.id}
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 p-2.5 bg-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="relative h-9 w-9 shrink-0 rounded-lg bg-slate-50 overflow-hidden">
                        {p.images?.[0] ? (
                          <Image
                            src={p.images[0] || IMAGE_FALLBACKS.product}
                            alt={p.name}
                            fill
                            sizes="36px"
                            className="object-contain p-0.5"
                          />
                        ) : (
                          <Package className="h-4 w-4 text-slate-400 m-auto mt-2.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500">SKU {p.id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isTrend ? (
                        <>
                          <select
                            value={activeTab}
                            disabled={savingId === p.id}
                            onChange={(e) =>
                              void saveTrendProduct(p.id, p.name, true, e.target.value as TrendCategoryTab)
                            }
                            className="h-8 rounded-lg border border-blue-200 bg-blue-50/60 px-2 text-[11px] font-bold text-slate-900"
                          >
                            <option value="nuevos">Novedades</option>
                            <option value="mas_vendidos">Más Vendidos</option>
                            <option value="ofertas">En Oferta</option>
                          </select>
                          <button
                            type="button"
                            disabled={savingId === p.id}
                            onClick={() => void saveTrendProduct(p.id, p.name, false, activeTab)}
                            className="h-8 w-8 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                            title="Quitar de Tendencias"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={savingId === p.id}
                          onClick={() => void saveTrendProduct(p.id, p.name, true, 'nuevos')}
                          className="h-8 px-2.5 rounded-lg bg-[#0F172A] hover:bg-catador-blue text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Poner en Novedades</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
