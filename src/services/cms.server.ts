import { cache } from 'react';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { MOCK_HOME_CMS_RESPONSE } from '@/constants/home-cms.mock';
import { Banner, StoreConfig, QuickCategory, AlliedBrand, FaqItem } from '@/types';
import { LOCAL_FAQ_FALLBACKS } from '@/lib/seo';

interface ServerCacheItem<T> {
  data: T;
  expiresAt: number;
}

let cachedBanners: ServerCacheItem<Banner[]> | null = null;
let cachedQuickCats: ServerCacheItem<QuickCategory[]> | null = null;
let cachedCatalogCats: ServerCacheItem<QuickCategory[]> | null = null;
let cachedConfig: ServerCacheItem<StoreConfig | null> | null = null;
let cachedAlliedBrands: ServerCacheItem<AlliedBrand[]> | null = null;
let cachedFaqs: ServerCacheItem<FaqItem[]> | null = null;

export function invalidateServerCmsCache() {
  cachedBanners = null;
  cachedQuickCats = null;
  cachedCatalogCats = null;
  cachedConfig = null;
  cachedAlliedBrands = null;
  cachedFaqs = null;
}

/**
 * Obtiene los banners activos directamente en Server Components (Cache 60s)
 */
export async function getAllBannersServer(onlyActive = false): Promise<Banner[]> {
  const now = Date.now();
  if (!onlyActive && cachedBanners && cachedBanners.expiresAt > now) {
    return cachedBanners.data;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .order('orden', { ascending: true });

    if (error) {
      console.error('Error en getBannersServer:', error);
      return [];
    }
    const banners = (data || []) as Banner[];
    cachedBanners = { data: banners, expiresAt: now + 60000 };
    return onlyActive ? banners.filter((b) => b.activo !== false) : banners;
  } catch (err) {
    console.error('Error cargando banners en servidor:', err);
    return [];
  }
}

/**
 * Obtiene las categorías rápidas activas directamente en Servidor (Cache 60s)
 */
export async function getQuickCategoriesServer(): Promise<QuickCategory[]> {
  const now = Date.now();
  if (cachedQuickCats && cachedQuickCats.expiresAt > now) {
    return cachedQuickCats.data;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('categorias_rapidas')
      .select('*')
      .eq('activo', true)
      .order('orden', { ascending: true });

    if (error) {
      console.error('Error en getQuickCategoriesServer:', error);
      return [];
    }
    const cats = ((data || []) as QuickCategory[]).filter(
      (cat) => (cat.show_on_homepage ?? cat.activo) !== false
    );
    cachedQuickCats = { data: cats, expiresAt: now + 60000 };
    return cats;
  } catch (err) {
    console.error('Error cargando categorias rapidas en servidor:', err);
    return [];
  }
}

/**
 * Obtiene todas las categorías activas del catálogo visual (/catalogo) en Servidor (Cache 60s)
 */
export async function getCatalogCategoriesServer(): Promise<QuickCategory[]> {
  const now = Date.now();
  if (cachedCatalogCats && cachedCatalogCats.expiresAt > now) {
    return cachedCatalogCats.data;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('categorias_rapidas')
      .select('*')
      .eq('activo', true)
      .order('orden', { ascending: true });

    if (error) {
      console.error('Error en getCatalogCategoriesServer:', error);
      return MOCK_HOME_CMS_RESPONSE.quickCategories;
    }

    const normalized = ((data || []) as QuickCategory[]).map((cat) => ({
      ...cat,
      icon_name: cat.icon_name || cat.icono || 'Wine',
      image_url: cat.image_url ?? null,
      is_featured: Boolean(cat.is_featured),
      show_on_homepage: cat.show_on_homepage ?? true,
    }));

    const result = normalized.length > 0 ? normalized : MOCK_HOME_CMS_RESPONSE.quickCategories;
    cachedCatalogCats = { data: result, expiresAt: now + 60000 };
    return result;
  } catch (err) {
    console.error('Error cargando catálogo de categorías en servidor:', err);
    return MOCK_HOME_CMS_RESPONSE.quickCategories;
  }
}

const fetchStoreConfigCachedInRequest = cache(async (): Promise<StoreConfig | null> => {
  const now = Date.now();
  if (cachedConfig && cachedConfig.expiresAt > now) {
    return cachedConfig.data;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('configuracion_tienda')
      .select('*')
      .eq('id', 'general')
      .single();

    if (error) {
      console.error('Error en getStoreConfigServer:', error);
      return null;
    }
    const cfg = data as StoreConfig;
    cachedConfig = { data: cfg, expiresAt: now + 30000 };
    return cfg;
  } catch (err) {
    console.error('Error cargando configuración en servidor:', err);
    return null;
  }
});

/**
 * Obtiene la configuración del negocio desde Supabase en el Servidor.
 * Deduplica llamadas múltiples dentro del mismo render SSR (React.cache) y usa caché corta (30s)
 * salvo cuando `bypassCache = true` (ej. validación forzada o checkout).
 */
export async function getStoreConfigServer(bypassCache = false): Promise<StoreConfig | null> {
  if (!bypassCache) {
    return fetchStoreConfigCachedInRequest();
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('configuracion_tienda')
      .select('*')
      .eq('id', 'general')
      .single();

    if (error) {
      console.error('Error en getStoreConfigServer:', error);
      return null;
    }
    const cfg = data as StoreConfig;
    cachedConfig = { data: cfg, expiresAt: Date.now() + 30000 };
    return cfg;
  } catch (err) {
    console.error('Error cargando configuración en servidor:', err);
    return null;
  }
}

/**
 * Obtiene las empresas y marcas aliadas activas directamente en el Servidor (Cache 60s)
 */
export async function getAlliedBrandsServer(): Promise<AlliedBrand[]> {
  const now = Date.now();
  if (cachedAlliedBrands && cachedAlliedBrands.expiresAt > now) {
    return cachedAlliedBrands.data;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('marcas_aliadas')
      .select('*')
      .eq('activo', true)
      .order('orden', { ascending: true });

    if (error) return [];
    const brands = (data || []) as AlliedBrand[];
    cachedAlliedBrands = { data: brands, expiresAt: now + 60000 };
    return brands;
  } catch {
    return [];
  }
}

/**
 * Obtiene preguntas frecuentes activas en Servidor con fallback local para SEO/SSR (Cache 60s)
 */
export async function getFaqItemsServer(onlyActive = true): Promise<FaqItem[]> {
  const now = Date.now();
  if (onlyActive && cachedFaqs && cachedFaqs.expiresAt > now) {
    return cachedFaqs.data;
  }

  try {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('preguntas_frecuentes')
      .select('*')
      .order('orden', { ascending: true });

    if (onlyActive) {
      query = query.eq('activo', true);
    }

    const { data, error } = await query;
    if (error) {
      return LOCAL_FAQ_FALLBACKS;
    }

    const list = (data || []) as FaqItem[];
    const result = list.length > 0 ? list : LOCAL_FAQ_FALLBACKS;
    if (onlyActive) {
      cachedFaqs = { data: result, expiresAt: now + 60000 };
    }
    return result;
  } catch {
    return LOCAL_FAQ_FALLBACKS;
  }
}

