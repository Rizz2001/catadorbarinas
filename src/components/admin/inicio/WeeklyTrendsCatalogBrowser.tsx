'use client';

import { Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { AdminProductPickerRow } from '@/components/admin/ui';
import { Product, ProductCmsConfig, TrendCategoryTab } from '@/types';
import { DEFAULT_GROUPS } from '@/constants/fallback-products';
import { getDefaultPurchaseMode, getEffectivePriceUsd } from '@/lib/inventory';

interface WeeklyTrendsCatalogBrowserProps {
  searchQuery: string;
  onSearchChange: (v: string) => void;
  selectedGroup: string;
  onGroupChange: (g: string) => void;
  loadingCatalog: boolean;
  catalogProducts: Product[];
  configMap: Map<string, ProductCmsConfig>;
  savingId: string | null;
  onSaveTrend: (sku: string, name: string, esTendencia: boolean, tab: TrendCategoryTab) => void;
}

export function WeeklyTrendsCatalogBrowser({
  searchQuery,
  onSearchChange,
  selectedGroup,
  onGroupChange,
  loadingCatalog,
  catalogProducts,
  configMap,
  savingId,
  onSaveTrend,
}: WeeklyTrendsCatalogBrowserProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="relative">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar botella o producto..."
            className="w-full h-9 rounded-xl border border-slate-200 pl-8 pr-3 text-xs"
          />
        </div>

        <select
          value={selectedGroup}
          onChange={(e) => onGroupChange(e.target.value)}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-800"
        >
          {DEFAULT_GROUPS.map((g) => (
            <option key={g.CodGrupo} value={g.CodGrupo}>
              {g.Nombre}
            </option>
          ))}
        </select>
      </div>

      {loadingCatalog ? (
        <div className="py-6 flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-catador-blue" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
          {catalogProducts.map((p) => {
            const cfg = configMap.get(p.id);
            const isTrend = Boolean(cfg?.es_tendencia ?? p.isWeeklyTrend);
            const activeTab = (cfg?.categoria_tendencia ?? p.trendTab ?? 'nuevos') as TrendCategoryTab;

            return (
              <AdminProductPickerRow
                key={p.id}
                sku={p.id}
                name={p.name}
                imageUrl={p.images[0]}
                basePriceUsd={getEffectivePriceUsd(p, getDefaultPurchaseMode(p))}
                highlighted={isTrend}
                actions={
                  isTrend ? (
                    <>
                      <select
                        value={activeTab}
                        disabled={savingId === p.id}
                        onChange={(e) => onSaveTrend(p.id, p.name, true, e.target.value as TrendCategoryTab)}
                        className="h-8 rounded-lg border border-blue-200 bg-white px-2 text-[11px] font-bold text-slate-900"
                      >
                        <option value="nuevos">Novedades</option>
                        <option value="mas_vendidos">Más Vendidos</option>
                        <option value="ofertas">En Oferta</option>
                      </select>
                      <button
                        type="button"
                        disabled={savingId === p.id}
                        onClick={() => onSaveTrend(p.id, p.name, false, activeTab)}
                        className="h-8 w-8 rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        title="Quitar de Tendencias"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={savingId === p.id}
                      onClick={() => onSaveTrend(p.id, p.name, true, 'nuevos')}
                      className="h-8 px-2.5 rounded-lg bg-[#0F172A] hover:bg-catador-blue text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Poner en Novedades</span>
                    </button>
                  )
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
