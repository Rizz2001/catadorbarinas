import Link from 'next/link';
import { MapPin, MessageCircle, HelpCircle, ChevronRight } from 'lucide-react';
import { FaqItem, StoreConfig } from '@/types';
import { APP_CONFIG } from '@/constants/config';
import {
  BARINAS_DELIVERY_ZONES,
  buildGoogleMapsUrl,
  buildWhatsAppUrl,
} from '@/lib/seo';
import { FaqAccordion } from './FaqAccordion';

interface HomeLocalSeoSectionProps {
  faqs: FaqItem[];
  storeConfig?: StoreConfig | null;
}

export function HomeLocalSeoSection({ faqs, storeConfig }: HomeLocalSeoSectionProps) {
  const storeName = storeConfig?.nombre_tienda || APP_CONFIG.name;
  const address = storeConfig?.direccion_fisica || APP_CONFIG.address;
  const mapsUrl = buildGoogleMapsUrl(storeConfig?.tienda_lat, storeConfig?.tienda_lng);
  const waUrl = buildWhatsAppUrl(
    storeConfig?.telefono_atencion,
    'Hola EL CATADOR., vi su página web y quiero consultar disponibilidad de licores, snacks y delivery en Barinas.'
  );
  const previewFaqs = faqs.slice(0, 5);

  return (
    <section
      aria-labelledby="seo-local-barinas-title"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-start pt-2"
    >
      <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 space-y-4 shadow-2xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-catador-blue/10 px-3 py-1 text-xs font-extrabold text-catador-blue">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span>Cobertura GPS en Barinas, Venezuela</span>
        </div>

        <h2
          id="seo-local-barinas-title"
          className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight"
        >
          Tu licorería y bodegón en Barinas para licores, cervezas y snacks
        </h2>

        <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed">
          En <strong>Gran Catador ({storeName})</strong> encuentras licores importados y nacionales a
          domicilio en Barinas —whiskies, rones, vinos, cervezas frías, hielo, snacks americanos y
          víveres esenciales— por unidad o caja cerrada con precios en $ USD y Bs. BCV.
        </p>

        <div className="space-y-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
            Zonas de delivery rápido en Barinas
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {BARINAS_DELIVERY_ZONES.slice(0, 8).map((zone) => (
              <li
                key={zone}
                className="rounded-full bg-slate-100 border border-slate-200/80 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                {zone}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-2 text-[13px] text-slate-600">
          <p className="font-semibold text-slate-800">{address}</p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2 text-xs font-extrabold min-h-[40px] transition-colors"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>Consultar por WhatsApp</span>
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 px-4 py-2 text-xs font-extrabold min-h-[40px] transition-colors"
            >
              <MapPin className="h-4 w-4 shrink-0 text-catador-blue" strokeWidth={1.75} />
              <span>Abrir en Google Maps</span>
            </a>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-catador-blue shrink-0" strokeWidth={1.75} />
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Preguntas frecuentes sobre delivery y pagos
            </h2>
          </div>
          <Link
            href="/preguntas-frecuentes"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-catador-blue hover:underline shrink-0"
          >
            <span>Ver todas</span>
            <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          </Link>
        </div>

        <FaqAccordion faqs={previewFaqs} defaultOpenFirst={false} />
      </div>
    </section>
  );
}
