import type { Metadata } from 'next';
import Link from 'next/link';
import { HelpCircle, MessageCircle, ArrowLeft } from 'lucide-react';
import { getFaqItemsServer, getStoreConfigServer } from '@/services/cms.server';
import { FaqAccordion } from '@/components/ecommerce';
import { STORE_HOURS_DISPLAY } from '@/lib/schedule';
import { OFFICIAL_LOGO_VERSIONED, OFFICIAL_OG_IMAGE } from '@/constants/config';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWhatsAppUrl,
  LOCAL_SEO_DEFAULTS,
} from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Preguntas Frecuentes (FAQ) | Delivery y Pagos Barinas',
  description:
    'Respuestas sobre delivery GPS en Barinas, pagos por Pago Móvil, Zelle y efectivo USD, tasa oficial BCV y compras por unidad o caja en EL CATADOR.',
  alternates: {
    canonical: '/preguntas-frecuentes',
  },
  openGraph: {
    title: 'Preguntas Frecuentes | EL CATADOR. Barinas',
    description:
      'Todo sobre delivery en Alto Barinas y toda la ciudad, tasa BCV, horarios y compras por caja cerrada.',
    url: '/preguntas-frecuentes',
    images: [{ ...OFFICIAL_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Preguntas Frecuentes | EL CATADOR. Barinas',
    description:
      'Todo sobre delivery en Barinas, tasa BCV, horarios y compras por caja cerrada.',
    images: [OFFICIAL_LOGO_VERSIONED],
  },
};

export default async function PreguntasFrecuentesPage() {
  const [faqs, storeConfig] = await Promise.all([
    getFaqItemsServer(true),
    getStoreConfigServer(),
  ]);

  const faqJsonLd = buildFaqJsonLd(faqs);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Inicio', path: '/' },
    { name: 'Preguntas Frecuentes', path: '/preguntas-frecuentes' },
  ]);
  const whatsappUrl = buildWhatsAppUrl(
    storeConfig?.telefono_atencion,
    LOCAL_SEO_DEFAULTS.whatsappInquiry
  );

  return (
    <main className="container mx-auto px-4 py-8 md:py-12 max-w-4xl space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-catador-blue hover:text-catador-blue-light"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Volver al Inicio
        </Link>
      </div>

      <header className="rounded-3xl bg-gradient-to-br from-catador-blue to-slate-900 p-6 sm:p-10 text-white space-y-3 shadow-lg">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-black text-amber-300">
          <HelpCircle className="h-4 w-4" strokeWidth={1.5} /> CENTRO DE AYUDA AL CLIENTE
        </div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
          Preguntas Frecuentes sobre Delivery y Pagos en Barinas
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
          Todo lo que necesitas saber sobre compras por unidad o caja, control de stock en tiempo real,
          cotización de delivery por GPS en Alto Barinas y toda la ciudad, y pagos a tasa oficial BCV.
        </p>
      </header>

      <section aria-label="Listado de preguntas frecuentes">
        <FaqAccordion faqs={faqs} defaultOpenFirst />
      </section>

      <section className="rounded-3xl bg-amber-50 border border-amber-200/80 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-black text-slate-900">
            ¿Necesitas atención directa con nuestro equipo en Barinas?
          </h2>
          <p className="text-xs text-slate-600">
            Horario de atención: {storeConfig?.horario_despacho || STORE_HOURS_DISPLAY}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] px-5 py-3 text-xs font-black text-white shadow-sm"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.5} /> WhatsApp Directo
          </a>
          <Link
            href="/catalogo"
            className="inline-flex items-center gap-2 rounded-xl bg-catador-blue hover:bg-catador-blue-light px-5 py-3 text-xs font-black text-white shadow-sm"
          >
            Explorar Catálogo
          </Link>
        </div>
      </section>
    </main>
  );
}
