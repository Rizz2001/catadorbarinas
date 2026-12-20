'use client';

import Link from 'next/link';
import {
  Flame,
  Image as ImageIcon,
  LayoutGrid,
  ShieldCheck,
  Sliders,
  Sparkles,
  Tags,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type HomeCmsTab = 'nodes' | 'trends' | 'categories' | 'flash' | 'seasonal';

interface HomePortadaGuideStripProps {
  activeTab: HomeCmsTab;
  onSelectTab: (tab: HomeCmsTab) => void;
}

const PORTADA_BLOCKS: Array<{
  id: string;
  orderLabel: string;
  title: string;
  hint: string;
  icon: typeof LayoutGrid;
  tab?: HomeCmsTab;
  href?: string;
}> = [
  {
    id: 'banners',
    orderLabel: '1. Arriba',
    title: 'Banner Principal',
    hint: 'Foto y titular grande',
    icon: ImageIcon,
    href: '/admin/banners',
  },
  {
    id: 'nodes-bento',
    orderLabel: '2. Bajo el Hero',
    title: 'Tarjetas y Garantías',
    hint: '4 accesos + 4 pilares',
    icon: LayoutGrid,
    tab: 'nodes',
  },
  {
    id: 'categories',
    orderLabel: '3. Accesos',
    title: 'Categorías Rápidas',
    hint: 'Iconos y departamentos',
    icon: Tags,
    tab: 'categories',
  },
  {
    id: 'trends',
    orderLabel: '4. Vitrina',
    title: 'Tendencias y Novedades',
    hint: 'Más vendidos / Novedades',
    icon: TrendingUp,
    tab: 'trends',
  },
  {
    id: 'flash',
    orderLabel: '5. Reloj',
    title: 'Ofertas del Día',
    hint: 'Contador y descuentos',
    icon: Flame,
    tab: 'flash',
  },
  {
    id: 'seasonal',
    orderLabel: '6. Ambiente',
    title: 'Efecto Temporada',
    hint: 'Nieve, Carnaval, etc.',
    icon: Sparkles,
    tab: 'seasonal',
  },
  {
    id: 'sections',
    orderLabel: '7. Títulos/Footer',
    title: 'Títulos y Pie',
    hint: 'Textos y visibilidad',
    icon: Sliders,
    href: '/admin/configuracion',
  },
];

export function HomePortadaGuideStrip({
  activeTab,
  onSelectTab,
}: HomePortadaGuideStripProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-2xs space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-catador-blue shrink-0" />
          <p className="text-xs font-extrabold text-slate-900">
            Mapa visual de tu portada (de arriba hacia abajo)
          </p>
        </div>
        <span className="text-[11px] text-slate-500">
          Haz clic en cualquier bloque para editarlo directamente
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {PORTADA_BLOCKS.map((block) => {
          const Icon = block.icon;
          const isActive = block.tab === activeTab;
          const content = (
            <>
              <div className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    'text-[10px] font-black uppercase tracking-wide',
                    isActive ? 'text-[#EB9C53]' : 'text-slate-400'
                  )}
                >
                  {block.orderLabel}
                </span>
                <Icon
                  className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    isActive ? 'text-[#EB9C53]' : 'text-slate-400'
                  )}
                  strokeWidth={1.75}
                />
              </div>
              <p
                className={cn(
                  'text-xs font-black leading-tight mt-1 truncate',
                  isActive ? 'text-white' : 'text-slate-900'
                )}
              >
                {block.title}
              </p>
              <p
                className={cn(
                  'text-[10px] truncate mt-0.5',
                  isActive ? 'text-slate-300' : 'text-slate-500'
                )}
              >
                {block.hint}
              </p>
            </>
          );

          const baseClass = cn(
            'rounded-xl border p-2.5 text-left transition-all cursor-pointer min-w-0',
            isActive
              ? 'bg-[#0F172A] border-[#0F172A] shadow-xs'
              : 'bg-[#F7F8FA] border-slate-200/80 hover:border-catador-blue/50 hover:bg-white'
          );

          if (block.href) {
            return (
              <Link key={block.id} href={block.href} className={baseClass}>
                {content}
              </Link>
            );
          }

          return (
            <button
              key={block.id}
              type="button"
              onClick={() => block.tab && onSelectTab(block.tab)}
              className={baseClass}
            >
              {content}
            </button>
          );
        })}
      </div>
    </section>
  );
}
