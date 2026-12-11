import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { fetchArticulosSmartVentas, fetchProductById } from '@/services/foxdata.service';
import { ProductDetailView } from '@/components/ecommerce';
import { formatUsd } from '@/lib/currency';
import {
  OFFICIAL_LOGO_PATH,
  OFFICIAL_OG_IMAGE,
} from '@/constants/config';
import {
  buildBreadcrumbJsonLd,
  buildProductJsonLd,
  truncateMeta,
} from '@/lib/seo';

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ grupo?: string }>;
}

export async function generateMetadata({ params, searchParams }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const sp = searchParams ? await searchParams : {};
  const product = await fetchProductById(id, sp.grupo);

  if (!product) {
    return {
      title: 'Producto no encontrado | EL CATADOR. Barinas',
      robots: { index: false, follow: true },
    };
  }

  const priceFormatted = formatUsd(product.priceUsd);
  const title = truncateMeta(`${product.name} (${priceFormatted}) | Barinas`, 60);
  const description = truncateMeta(
    `Compra ${product.name} en Barinas por ${priceFormatted} ($ USD y Bs. BCV) por unidad o caja en EL CATADOR. Delivery GPS o retiro en tienda.`,
    155
  );
  const canonicalUrl = `/producto/${encodeURIComponent(product.id)}${
    product.codGrupo ? `?grupo=${encodeURIComponent(product.codGrupo)}` : ''
  }`;
  const hasRealImages =
    product.images.length > 0 &&
    !product.images.every((img) => img === OFFICIAL_LOGO_PATH || img.includes('logo'));
  const ogImages = hasRealImages ? product.images : [{ ...OFFICIAL_OG_IMAGE }];
  const twitterImages = hasRealImages ? product.images : [OFFICIAL_OG_IMAGE.url];

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: ogImages,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: twitterImages,
    },
  };
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const { id } = await params;
  const sp = searchParams ? await searchParams : {};
  const product = await fetchProductById(id, sp.grupo);

  if (!product) {
    notFound();
  }

  // Cargar productos relacionados del mismo grupo y subgrupo
  const groupProducts = await fetchArticulosSmartVentas(
    product.codGrupo || sp.grupo || '01',
    product.codSubgrupo
  );
  const relatedProducts = groupProducts
    .filter((p) => p.id !== product.id && p.inStock)
    .slice(0, 5);

  const productJsonLd = buildProductJsonLd(product);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', path: '/' },
    {
      name: product.category,
      path: product.codGrupo ? `/catalogo/${product.codGrupo}` : '/catalogo',
    },
    {
      name: product.name,
      path: `/producto/${encodeURIComponent(product.id)}${
        product.codGrupo ? `?grupo=${encodeURIComponent(product.codGrupo)}` : ''
      }`,
    },
  ]);

  return (
    <main className="container mx-auto max-w-7xl px-3 sm:px-4 py-4 md:py-8 space-y-4 sm:space-y-6 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb de Navegación */}
      <nav className="flex items-center gap-2 text-xs text-slate-500 overflow-x-auto whitespace-nowrap scrollbar-none">
        <Link href="/" className="hover:text-catador-blue transition-colors">
          Inicio
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" strokeWidth={1.5}/>
        <Link
          href={product.codGrupo ? `/catalogo/${product.codGrupo}` : '/catalogo'}
          className="hover:text-catador-blue transition-colors"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" strokeWidth={1.5}/>
        <span className="font-bold text-slate-800 truncate">{product.name}</span>
      </nav>

      {/* Ficha Completa del Producto + Relacionados */}
      <ProductDetailView product={product} relatedProducts={relatedProducts} />
    </main>
  );
}
