import type { MetadataRoute } from 'next';
import { DEFAULT_GROUPS } from '@/constants/fallback-products';
import { APP_CONFIG, OFFICIAL_LOGO_PATH } from '@/constants/config';
import {
  fetchArticulosSmartVentas,
  fetchGruposInv,
  fetchSubgruposInv,
} from '@/services/foxdata.service';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = APP_CONFIG.siteUrl;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${baseUrl}/catalogo`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    {
      url: `${baseUrl}/preguntas-frecuentes`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    { url: `${baseUrl}/privacidad`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/terminos`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  let groups = DEFAULT_GROUPS.map((g) => ({ CodGrupo: g.CodGrupo }));
  try {
    const liveGroups = await fetchGruposInv();
    if (liveGroups.length > 0) {
      groups = liveGroups;
    }
  } catch {
    // fallback a grupos por defecto
  }

  const groupRoutes: MetadataRoute.Sitemap = groups.map((group) => ({
    url: `${baseUrl}/catalogo/${group.CodGrupo}`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const subgroupRoutes: MetadataRoute.Sitemap = [];
  const productRoutes: MetadataRoute.Sitemap = [];

  try {
    const groupResults = await Promise.allSettled(
      groups.map(async (group) => {
        const [subgroups, products] = await Promise.all([
          fetchSubgruposInv(group.CodGrupo),
          fetchArticulosSmartVentas(group.CodGrupo),
        ]);
        return { codGrupo: group.CodGrupo, subgroups, products };
      })
    );

    const seenProductUrls = new Set<string>();
    for (const res of groupResults) {
      if (res.status !== 'fulfilled') continue;
      const { codGrupo, subgroups, products } = res.value;

      for (const sub of subgroups) {
        if (!sub?.CodSubgrupo) continue;
        subgroupRoutes.push({
          url: `${baseUrl}/catalogo/${codGrupo}/${sub.CodSubgrupo}`,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.75,
        });
      }

      for (const p of products) {
        if (!p.inStock && !p.allowBackorder) continue;
        const url = `${baseUrl}/producto/${encodeURIComponent(p.id)}?grupo=${encodeURIComponent(codGrupo)}`;
        if (seenProductUrls.has(url)) continue;
        seenProductUrls.add(url);
        const realImages = (p.images || []).filter(
          (img) => Boolean(img) && img !== OFFICIAL_LOGO_PATH && !img.includes('logo') && img.startsWith('http')
        );
        productRoutes.push({
          url,
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.7,
          ...(realImages.length > 0 ? { images: realImages.slice(0, 2) } : {}),
        });
      }
    }
  } catch {
    // Mantiene sitemap válido con rutas estáticas y grupos aunque FoxData no responda
  }

  return [...staticRoutes, ...groupRoutes, ...subgroupRoutes, ...productRoutes.slice(0, 1500)];
}
