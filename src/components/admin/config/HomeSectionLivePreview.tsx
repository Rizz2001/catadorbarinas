'use client';

import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { StoreConfig } from '@/types';
import { cn } from '@/lib/utils';
import { HomeSectionPreviewCards, type HomePreviewSection } from './HomeSectionPreviewCards';

export type { HomePreviewSection };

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
              isVisible ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-200 text-slate-600 border-slate-300'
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
                activeSection === tab.id ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={cn('transition-opacity', !isVisible && 'opacity-55')}>
        <HomeSectionPreviewCards form={form} activeSection={activeSection} />
      </div>
    </div>
  );
}
