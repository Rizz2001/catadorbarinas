'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, Grid3X3, Sparkles, Package, Heart, User, ChevronRight } from 'lucide-react';
import { DEPARTMENTS } from '@/constants/config';

interface MobileCategoriesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  storeName: string;
}

export function MobileCategoriesDrawer({
  isOpen,
  onClose,
  storeName,
}: MobileCategoriesDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[70] md:hidden flex" role="dialog" aria-modal="true" aria-label="Menú de categorías">
      <div
        className="fixed inset-0 bg-[#081229]/60 backdrop-blur-[2px] animate-in fade-in duration-150"
        onClick={onClose}
      />

      <aside className="relative z-10 w-[84vw] max-w-[320px] h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-200">
        <div className="bg-[#081229] text-white px-4 py-3.5 flex items-center justify-between border-b border-white/10">
          <div>
            <p className="text-sm font-black tracking-tight text-white">{storeName}</p>
            <p className="text-[11px] font-bold text-[#EB9C53]">Bodegón &amp; Licores Barinas</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          <div className="space-y-1.5">
            <Link
              href="/catalogo"
              onClick={onClose}
              className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0F172A] text-white text-[13px] font-extrabold"
            >
              <span className="flex items-center gap-2.5">
                <Grid3X3 className="h-4 w-4 text-[#EB9C53]" strokeWidth={1.75} />
                <span>Ver Catálogo Completo</span>
              </span>
              <ChevronRight className="h-4 w-4 text-white/70" />
            </Link>

            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/#ofertas"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-[#FEF3C7]/70 border border-[#EB9C53]/40 text-[#8B3E03] text-xs font-extrabold"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>Ofertas</span>
              </Link>
              <Link
                href="/catalogo/01?caja=1"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-[#F7F8FA] border border-slate-200 text-[#0F172A] text-xs font-extrabold"
              >
                <Package className="h-3.5 w-3.5 shrink-0 text-[#B6683E]" strokeWidth={2} />
                <span>Por Caja</span>
              </Link>
            </div>
          </div>

          <div>
            <p className="px-2 mb-2 text-[11px] font-black uppercase tracking-wider text-slate-400">
              Departamentos
            </p>
            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden bg-white">
              {DEPARTMENTS.map((dept) => (
                <Link
                  key={dept.id}
                  href={`/catalogo/${dept.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] text-[13px] font-semibold text-slate-800 hover:bg-slate-50 active:bg-slate-100 transition-colors"
                >
                  <span>{dept.name}</span>
                  <ChevronRight className="h-4 w-4 text-slate-300" strokeWidth={1.75} />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-slate-200 bg-[#F7F8FA] grid grid-cols-2 gap-2">
          <Link
            href="/favoritos"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
          >
            <Heart className="h-4 w-4 text-[#B6683E]" strokeWidth={1.75} />
            <span>Favoritos</span>
          </Link>
          <Link
            href="/cuenta"
            onClick={onClose}
            className="flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
          >
            <User className="h-4 w-4 text-[#0F172A]" strokeWidth={1.75} />
            <span>Mi Cuenta</span>
          </Link>
        </div>
      </aside>
    </div>,
    document.body
  );
}
