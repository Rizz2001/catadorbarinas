'use client';

import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileScrollDotsProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  itemCount: number;
  hiddenAbove?: 'sm' | 'md';
  hintLabel?: string;
  className?: string;
}

/**
 * Indicador táctil de desplazamiento horizontal para móviles: muestra cuántos bloques
 * quedan fuera de pantalla y anima la píldora activa al deslizar.
 */
export function MobileScrollDots({
  scrollRef,
  itemCount,
  hiddenAbove = 'md',
  hintLabel = 'Desliza',
  className,
}: MobileScrollDotsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || itemCount <= 1) return;

    let rafId = 0;
    const syncState = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      setCanScroll(maxScroll > 12);
      if (maxScroll <= 12) {
        setActiveIndex(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
      setActiveIndex(Math.round(ratio * (itemCount - 1)));
    };

    const handleScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(syncState);
    };

    syncState();
    el.addEventListener('scroll', handleScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncState) : null;
    ro?.observe(el);

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', handleScroll);
      ro?.disconnect();
    };
  }, [scrollRef, itemCount]);

  if (itemCount <= 1 || !canScroll) return null;

  const scrollToDot = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = (idx / Math.max(1, itemCount - 1)) * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 pt-2 px-0.5',
        hiddenAbove === 'sm' ? 'sm:hidden' : 'md:hidden',
        className
      )}
    >
      <div className="flex items-center gap-1.5" aria-label="Progreso del carrusel">
        {Array.from({ length: itemCount }).map((_, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToDot(idx)}
              aria-label={`Ver elemento ${idx + 1} de ${itemCount}`}
              className={cn(
                'h-1.5 rounded-full transition-all duration-200 cursor-pointer',
                isActive ? 'w-5 bg-[#0F172A]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'
              )}
            />
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => scrollToDot(Math.min(itemCount - 1, activeIndex + 1))}
        className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-slate-500 hover:text-[#0F172A] transition-colors cursor-pointer"
      >
        <span>{hintLabel}</span>
        <ChevronRight className="h-3.5 w-3.5 animate-pulse" strokeWidth={2} />
      </button>
    </div>
  );
}
