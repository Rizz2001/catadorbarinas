'use client';

import { useState } from 'react';
import { Eye, EyeOff, Flame, Package, ShieldCheck, Sparkles, Store, Tag, TrendingUp } from 'lucide-react';
import { StoreConfig } from '@/types';
import { cn } from '@/lib/utils';

export type HomePreviewSection =
  | 'confianza'
  | 'tendencias'
  | 'ofertas'
  | 'aliados'
  | 'catalogo'
  | 'footer';

interface HomeSectionLivePreviewProps {
  form: StoreConfig;
  activeSection: HomePreviewSection;
  onSelectSection: (section: HomePreviewSection) => void;
}

const SECTION_TABS: Array<{ id: HomePreviewSection; label: string }> = [
  { id: 'confianza', label: '0. Garantías' },
  { id: 'tendencias', label: '1. Tendencias / Novedades' },
  { id: 'ofertas', label: '2. Ofertas' },
  { id: 'aliados', label: '3. Aliadas' },
  { id: 'catalogo', label: '4. Catálogo' },
  { id: 'footer', label: '5. Footer' },
];

export function HomeSectionLivePreview({
  form,
  activeSection,
  onSelectSection,
}: HomeSectionLivePreviewProps) {
  const [previewTrendTab, setPreviewTrendTab] = useState<'mas_vendidos' | 'ofertas' | 'nuevos'>('nuevos');

  const sectionVisibility: Record<HomePreviewSection, boolean> = {
    confianza: form.seccion_confianza_activa !== false,
    tendencias: form.seccion_tendencias_activa !== false,
    ofertas: form.seccion_ofertas_activa !== false,
    aliados: form.seccion_aliados_activa !== false,
    catalogo: true,
    footer: true,
  };

  const isVisible = sectionVisibility[activeSection];

  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[#0F172A] px-2.5 text-[10px] font-black uppercase tracking-wider text-[#EB9C53]">
            <Sparkles className="h-3 w-3" />
            Vista Previa en Vivo
          </span>
          <span
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[10px] font-extrabold border',
              isVisible
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-200 text-slate-600 border-slate-300'
            )}
          >
            {isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            {isVisible ? 'Visible en portada' : 'Oculta en portada'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {SECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer border',
                activeSection === tab.id
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cn('transition-opacity', !isVisible && 'opacity-55')}>
        {activeSection === 'confianza' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3 grid grid-cols-2 lg:grid-cols-4 gap-2">
            {([0, 1, 2, 3] as const).map((idx) => {
              const m = form.metricas_confianza?.[idx];
              return (
                <div key={idx} className="rounded-xl bg-[#F7F8FA] p-2.5 flex items-start gap-2 border border-slate-200/70">
                  <div className="h-7 w-7 rounded-lg bg-[#FEF3C7] border border-[#EB9C53]/60 flex items-center justify-center text-[#0F172A] shrink-0">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-white border border-slate-200 px-1.5 py-0.5 text-[9px] font-black text-[#0F172A]">
                      {m?.figura || `Dato #${idx + 1}`}
                    </span>
                    <p className="text-[11px] font-black text-slate-900 truncate mt-1">
                      {m?.titulo || 'Garantía Oficial'}
                    </p>
                    <p className="text-[10px] text-slate-500 line-clamp-1">
                      {m?.subtitulo || 'Descripción operativa'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeSection === 'tendencias' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-[#0F172A]" />
                  <span>{form.seccion_tendencias_titulo?.trim() || 'Tendencias de la Semana'}</span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  {form.seccion_tendencias_subtitulo?.trim() ||
                    'Los productos más pedidos en Barinas con precios duales en tiempo real'}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-[#F7F8FA] p-1 rounded-full border border-slate-200">
                {[
                  { id: 'mas_vendidos' as const, label: 'Más Vendidos' },
                  { id: 'ofertas' as const, label: 'En Oferta' },
                  { id: 'nuevos' as const, label: 'Novedades' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreviewTrendTab(t.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[10px] font-extrabold cursor-pointer transition-colors',
                      previewTrendTab === t.id ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="rounded-xl border border-slate-200 p-2 space-y-1.5 bg-white">
                  <div className="h-9 rounded-lg bg-[#F7F8FA] flex items-center justify-center text-slate-300">
                    <Package className="h-4 w-4" />
                  </div>
                  <div className="h-2 w-10 rounded bg-[#FEF3C7]" />
                  <p className="text-[10px] font-bold text-slate-700 truncate">
                    {previewTrendTab === 'nuevos'
                      ? `Novedad #${n}`
                      : previewTrendTab === 'ofertas'
                      ? `Oferta #${n}`
                      : `Top #${n}`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'ofertas' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#EB9C53]/60 px-2 py-0.5 text-[10px] font-extrabold text-[#8B3E03]">
                <Flame className="h-3 w-3" /> Ofertas del Día
              </span>
              <h4 className="text-sm font-black text-slate-900 mt-1">
                {form.seccion_ofertas_titulo?.trim() || 'Ofertas Destacadas del Día'}
              </h4>
            </div>
            <div className="flex items-center gap-1 tabular-nums text-[11px] font-black">
              <span className="rounded-md bg-[#FEF3C7] border border-[#EB9C53]/60 px-2 py-1 text-[#8B3E03]">12h</span>
              <span>:</span>
              <span className="rounded-md bg-[#FEF3C7] border border-[#EB9C53]/60 px-2 py-1 text-[#8B3E03]">00m</span>
              <span>:</span>
              <span className="rounded-md bg-[#FEF3C7] border border-[#EB9C53]/60 px-2 py-1 text-[#8B3E03]">00s</span>
            </div>
          </div>
        )}

        {activeSection === 'aliados' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Store className="h-4 w-4 text-[#0F172A]" />
                <span>{form.seccion_aliados_titulo?.trim() || 'Empresas y Marcas Aliadas Oficiales'}</span>
              </h4>
              <span className="text-[10px] font-bold text-slate-500">Mín. 6 marcas activas</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="rounded-lg bg-[#F7F8FA] border border-slate-200/80 p-2 text-center text-[10px] font-bold text-slate-500">
                  Marca {n}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'catalogo' && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-[#0F172A]" />
                  <span>{form.catalogo_titulo?.trim() || 'Catálogo General Bodegón'}</span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  {form.catalogo_subtitulo?.trim() ||
                    'Inventario en tiempo real sincronizado con precios oficiales en $ USD y Bs. BCV'}
                </p>
              </div>
              <span className="rounded-full bg-[#F7F8FA] border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                10 de 40
              </span>
            </div>
            <div className="flex gap-1.5">
              <span className="rounded-full bg-[#0F172A] text-white px-2.5 py-1 text-[10px] font-extrabold">Licores</span>
              <span className="rounded-full bg-white border border-slate-200 text-slate-600 px-2.5 py-1 text-[10px] font-bold">Cervezas</span>
              <span className="rounded-full bg-white border border-slate-200 text-slate-600 px-2.5 py-1 text-[10px] font-bold">Refrescos</span>
            </div>
          </div>
        )}

        {activeSection === 'footer' && (
          <div className="rounded-2xl bg-[#001754] text-slate-200 p-3.5 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              <div>
                <span className="text-xs font-black text-white block">{form.nombre_tienda || 'EL CATADOR.'}</span>
                <p className="text-slate-300 line-clamp-2 mt-1">
                  {form.footer_descripcion?.trim() ||
                    'Distribuidora y bodegón en Barinas con venta al detal por unidad y al mayor por caja cerrada.'}
                </p>
              </div>
              <div>
                <span className="text-xs font-black text-white block">Transparencia Bimonetaria</span>
                <p className="text-slate-300 line-clamp-2 mt-1">
                  {form.footer_transparencia_texto?.trim() ||
                    'Precios expresados en $ USD y Bolívares a tasa oficial BCV.'}
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-white/10 text-[10px] font-semibold text-slate-300 flex justify-between">
              <span>© {new Date().getFullYear()} {form.razon_social}</span>
              <span>{form.footer_subdireccion?.trim() || form.direccion_fisica}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
