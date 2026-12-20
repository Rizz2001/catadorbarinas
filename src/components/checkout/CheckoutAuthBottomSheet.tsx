'use client';

import Link from 'next/link';
import { LogIn, ShieldCheck, UserCheck, UserPlus, X } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth';
import { formatUsd, formatVes } from '@/lib/currency';

interface CheckoutAuthBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  itemCount: number;
  subtotalUsd: number;
  subtotalVes: number;
}

/**
 * Auth Bottom Sheet (rounded-t-3xl) mostrado antes de pasar a /checkout
 * cuando el cliente aún no ha iniciado sesión.
 */
export function CheckoutAuthBottomSheet({
  isOpen,
  onClose,
  itemCount,
  subtotalUsd,
  subtotalVes,
}: CheckoutAuthBottomSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-bottom-sheet-title"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs animate-in fade-in"
      />

      <div className="relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-7 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-2xl border border-slate-200 space-y-5 animate-in slide-in-from-bottom duration-200">
        <div className="sm:hidden flex justify-center -mt-2 mb-1">
          <div className="h-1.5 w-11 rounded-full bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso de inicio de sesión"
          className="absolute top-4 right-4 h-9 w-9 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>

        <div className="flex flex-col items-center text-center space-y-2 pt-1">
          <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#FEF3C7] border border-[#EB9C53]/60 text-[#0F172A]">
            <UserCheck className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h2
            id="auth-bottom-sheet-title"
            className="text-lg sm:text-xl font-black text-slate-900 tracking-tight"
          >
            Regístrate o inicia sesión
          </h2>
          <p className="text-[13px] text-slate-600 leading-relaxed max-w-xs">
            Para calcular tu tarifa exacta de delivery GPS en Barinas y abrir el chat en vivo con tu pedido.
          </p>
        </div>

        <div className="rounded-2xl bg-[#F7F8FA] border border-slate-200/80 p-3.5 space-y-1.5 tabular-nums">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Carrito guardado ({itemCount} {itemCount === 1 ? 'artículo' : 'artículos'})</span>
            <span className="font-black text-slate-900">{formatUsd(subtotalUsd)}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              Tu carrito se conserva
            </span>
            <span className="font-bold text-slate-600">{formatVes(subtotalVes)}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <GoogleSignInButton redirectTo="/checkout" label="Continuar con Google" />

          <Link
            href="/login?redirect=/checkout"
            onClick={onClose}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-full bg-[#0F172A] hover:bg-[#001754] py-3 px-5 text-sm font-extrabold text-white transition-colors"
          >
            <LogIn className="h-4 w-4" strokeWidth={1.75} />
            <span>Iniciar sesión</span>
          </Link>

          <Link
            href="/registro?redirect=/checkout"
            onClick={onClose}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-[#F7F8FA] hover:bg-slate-100 py-2.5 px-5 text-sm font-extrabold text-slate-800 transition-colors"
          >
            <UserPlus className="h-4 w-4" strokeWidth={1.75} />
            <span>Crear cuenta nueva</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[40px] text-center text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
