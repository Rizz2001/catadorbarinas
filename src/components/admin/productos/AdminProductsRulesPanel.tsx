'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Loader2, PackageOpen, Search } from 'lucide-react';
import { SegmentedControl, SegmentedControlItem } from '@/components/admin/ui';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Product, ProductCmsConfig } from '@/types';
import { DEFAULT_GROUPS } from '@/constants/fallback-products';
import { useAdminCatalogLookup } from '@/hooks/useAdminCatalogLookup';
import { ProductConfigModal } from '../ProductConfigModal';
import { AdminProductRuleRow } from './AdminProductRuleRow';

type RuleFilterTab = 'all' | 'zero_price' | 'trends' | 'deals' | 'hidden';

interface AdminProductsRulesPanelProps {
  onPhotoUploaded?: () => void;
}

export function AdminProductsRulesPanel({ onPhotoUploaded }: AdminProductsRulesPanelProps) {
  const [filterTab, setFilterTab] = useState<RuleFilterTab>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const {
    selectedGroup,
    setSelectedGroup,
    searchQuery,
    setSearchQuery,
    catalogProducts,
    configs,
    setConfigs,
    configMap,
    loadingCatalog,
    savingId,
    reload,
    saveProductCmsRule,
  } = useAdminCatalogLookup({ initialGroup: '01', searchLimit: 80 });

  const tabCounts = useMemo(() => {
    let trends = 0;
    let deals = 0;
    let hidden = 0;
    let zeroPrice = 0;
    catalogProducts.forEach((p) => {
      const cfg = configMap.get(p.id);
      if (cfg?.es_tendencia ?? p.isWeeklyTrend) trends++;
      if (cfg?.es_oferta_destacada ?? p.isDealOfTheDay) deals++;
      if (cfg?.oculto_en_web ?? p.hiddenFromStore) hidden++;
      if (p.zeroPriceIssue || p.priceUsd <= 0) zeroPrice++;
    });
    return { all: catalogProducts.length, zeroPrice, trends, deals, hidden };
  }, [catalogProducts, configMap]);

  const filteredProducts = useMemo(() => {
    return catalogProducts.filter((p) => {
      const cfg = configMap.get(p.id);
      if (filterTab === 'zero_price') return Boolean(p.zeroPriceIssue || p.priceUsd <= 0);
      if (filterTab === 'trends') return Boolean(cfg?.es_tendencia ?? p.isWeeklyTrend);
      if (filterTab === 'deals') return Boolean(cfg?.es_oferta_destacada ?? p.isDealOfTheDay);
      if (filterTab === 'hidden') return Boolean(cfg?.oculto_en_web ?? p.hiddenFromStore);
      return true;
    });
  }, [catalogProducts, configMap, filterTab]);

  const handleQuickToggle = (
    product: Product,
    field: 'es_tendencia' | 'es_oferta_destacada' | 'oculto_en_web'
  ) => {
    const existing = configMap.get(product.id);
    const currentValue =
      field === 'es_tendencia'
        ? Boolean(existing?.es_tendencia ?? product.isWeeklyTrend)
        : field === 'es_oferta_destacada'
        ? Boolean(existing?.es_oferta_destacada ?? product.isDealOfTheDay)
        : Boolean(existing?.oculto_en_web ?? product.hiddenFromStore);

    void saveProductCmsRule(
      product.id,
      product.name,
      { [field]: !currentValue },
      `Regla actualizada para ${product.name}`
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 relative min-w-0">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" strokeWidth={1.5} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, marca o SKU..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-catador-blue"
          />
        </div>

        <div className="md:col-span-3 min-w-0">
          <select
            value={selectedGroup}
            onChange={(e) => {
              setSearchQuery('');
              setSelectedGroup(e.target.value);
            }}
            className="w-full rounded-lg border border-slate-200 p-2 text-xs font-bold text-slate-800 bg-slate-50"
          >
            {DEFAULT_GROUPS.map((g) => (
              <option key={g.CodGrupo} value={g.CodGrupo}>
                {g.CodGrupo}: {g.Nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-5 min-w-0 overflow-x-auto no-scrollbar tabular-nums flex items-center">
          <SegmentedControl
            size="sm"
            layout="fill"
            label="Filtrar artículos"
            value={filterTab}
            onChange={(val) => setFilterTab(val as RuleFilterTab)}
            className="w-full"
          >
            <SegmentedControlItem value="all" label={`Todos (${tabCounts.all})`} />
            <SegmentedControlItem value="zero_price" label={`Precio $0 (${tabCounts.zeroPrice})`} />
            <SegmentedControlItem value="trends" label={`Tendencias (${tabCounts.trends})`} />
            <SegmentedControlItem value="deals" label={`Ofertas (${tabCounts.deals})`} />
            <SegmentedControlItem value="hidden" label={`Ocultos (${tabCounts.hidden})`} />
          </SegmentedControl>
        </div>
      </div>

      {tabCounts.zeroPrice > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2 text-amber-950 font-semibold">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" strokeWidth={1.8} />
            <span>
              <strong>{tabCounts.zeroPrice} artículo(s)</strong> en este departamento reportan precio <strong>$0</strong> en Unidad o Caja desde Lista 5 (FoxData ERP).
            </span>
          </div>
          {filterTab !== 'zero_price' && (
            <button
              type="button"
              onClick={() => setFilterTab('zero_price')}
              className="shrink-0 rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 font-extrabold transition-colors cursor-pointer"
            >
              Ver alertas ($0)
            </button>
          )}
        </div>
      )}

      {loadingCatalog ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm font-bold text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-catador-blue" strokeWidth={1.5} />
          <span>Cargando inventario y reglas...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8">
          <EmptyState
            icon={<PackageOpen className="h-10 w-10 text-slate-400" strokeWidth={1.5} />}
            title="Sin artículos en este filtro"
            description="Cambia el departamento o selecciona otra pestaña de visualización."
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-sm divide-y divide-slate-100">
          {filteredProducts.slice(0, 60).map((product) => (
            <AdminProductRuleRow
              key={product.id}
              product={product}
              config={configMap.get(product.id)}
              isSaving={savingId === product.id}
              onQuickToggle={handleQuickToggle}
              onEdit={setEditingProduct}
            />
          ))}
        </div>
      )}

      {editingProduct && (
        <ProductConfigModal
          product={editingProduct}
          existingConfig={configs.find((c) => c.cod_articulo.trim() === editingProduct.id)}
          onClose={() => setEditingProduct(null)}
          onPhotoUpdated={onPhotoUploaded}
          onSaved={(saved: ProductCmsConfig) => {
            setConfigs((prev) => [
              saved,
              ...prev.filter((c) => c.cod_articulo.trim() !== saved.cod_articulo.trim()),
            ]);
            setEditingProduct(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}
