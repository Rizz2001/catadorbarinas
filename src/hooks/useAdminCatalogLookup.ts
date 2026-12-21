'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '@astryxdesign/core/Toast';
import { Product, ProductCmsConfig } from '@/types';
import {
  getProductCmsConfigs,
  revalidateStorefrontCache,
  upsertProductCmsConfig,
} from '@/services/cms.service';

interface UseAdminCatalogLookupOptions {
  initialGroup?: string;
  searchLimit?: number;
}

/**
 * Hook compartido para consultar inventario FoxData (incluyendo ocultos),
 * sincronizar reglas `productos_config_cms` y revalidar la caché pública.
 */
export function useAdminCatalogLookup({
  initialGroup = '01',
  searchLimit = 60,
}: UseAdminCatalogLookupOptions = {}) {
  const showToast = useToast();
  const [selectedGroup, setSelectedGroup] = useState(initialGroup);
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [configs, setConfigs] = useState<ProductCmsConfig[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const url =
        searchQuery.trim().length >= 2
          ? `/api/search?q=${encodeURIComponent(searchQuery.trim())}&limit=${searchLimit}&includeHidden=true`
          : `/api/catalog?codGrupo=${selectedGroup}&includeHidden=true`;

      const [res, cmsList] = await Promise.all([fetch(url), getProductCmsConfigs()]);
      const data = await res.json();
      setCatalogProducts((data.products || []) as Product[]);
      setConfigs(cmsList);
    } finally {
      setLoadingCatalog(false);
    }
  }, [selectedGroup, searchQuery, searchLimit]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const configMap = useMemo(() => {
    const map = new Map<string, ProductCmsConfig>();
    configs.forEach((cfg) => map.set(cfg.cod_articulo.trim(), cfg));
    return map;
  }, [configs]);

  const saveProductCmsRule = useCallback(
    async (
      sku: string,
      name: string,
      patch: Partial<ProductCmsConfig>,
      toastMessage?: string
    ): Promise<ProductCmsConfig | null> => {
      setSavingId(sku);
      try {
        const existing = configMap.get(sku);
        const saved = await upsertProductCmsConfig({
          ...existing,
          cod_articulo: sku,
          nombre_referencia: existing?.nombre_referencia || name,
          modalidad_venta: existing?.modalidad_venta || 'ambos',
          ...patch,
        });

        setConfigs((prev) => {
          const exists = prev.some((c) => c.cod_articulo.trim() === sku);
          if (!exists) return [saved, ...prev];
          return prev.map((c) => (c.cod_articulo.trim() === sku ? saved : c));
        });

        setCatalogProducts((prev) =>
          prev.map((p) =>
            p.id === sku
              ? {
                  ...p,
                  saleMode: saved.modalidad_venta,
                  isWeeklyTrend: saved.es_tendencia,
                  trendTab: saved.categoria_tendencia,
                  isDealOfTheDay: saved.es_oferta_destacada,
                  hiddenFromStore: saved.oculto_en_web,
                }
              : p
          )
        );

        await revalidateStorefrontCache();
        if (toastMessage) {
          showToast({ body: toastMessage });
        }
        return saved;
      } catch (err) {
        showToast({
          body: err instanceof Error ? err.message : 'Error guardando regla del producto.',
          type: 'error',
        });
        return null;
      } finally {
        setSavingId(null);
      }
    },
    [configMap, showToast]
  );

  return {
    selectedGroup,
    setSelectedGroup,
    searchQuery,
    setSearchQuery,
    catalogProducts,
    setCatalogProducts,
    configs,
    setConfigs,
    configMap,
    loadingCatalog,
    savingId,
    reload: loadData,
    saveProductCmsRule,
  };
}
