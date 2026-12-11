'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItem } from '@/types';
import { cn } from '@/lib/utils';

interface FaqAccordionProps {
  faqs: FaqItem[];
  defaultOpenFirst?: boolean;
}

export function FaqAccordion({ faqs, defaultOpenFirst = true }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(() =>
    defaultOpenFirst && faqs[0] ? faqs[0].id : null
  );

  if (faqs.length === 0) return null;

  return (
    <div className="space-y-3">
      {faqs.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-2xs transition-all"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
            >
              <div className="space-y-1 min-w-0">
                <span className="text-[11px] font-black uppercase tracking-wider text-catador-amber-dark block">
                  {item.categoria}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {item.pregunta}
                </h3>
              </div>
              <ChevronDown
                className={cn(
                  'h-5 w-5 text-slate-400 shrink-0 transition-transform duration-200',
                  isOpen && 'rotate-180 text-catador-blue'
                )}
                strokeWidth={1.75}
              />
            </button>

            {isOpen && (
              <div className="px-4 sm:px-5 pb-5 pt-1 text-[13px] sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                {item.respuesta}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
