'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bike, LogOut, Navigation, RefreshCw, Sun, User } from 'lucide-react';
import { signOutUser } from '@/services/auth.service';
import { cn } from '@/lib/utils';

interface DriverTopHeaderProps {
  driverName: string;
  isTracking: boolean;
  wakeLockActive: boolean;
  refreshing: boolean;
  onRefresh: () => void;
}

export function DriverTopHeader({
  driverName,
  isTracking,
  wakeLockActive,
  refreshing,
  onRefresh,
}: DriverTopHeaderProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch {
      // Continuar salida
    }
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-[#0F172A] text-white border-b border-white/10 shadow-sm">
      <div className="max-w-3xl mx-auto px-3.5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-[#0016C2] border border-white/15 flex items-center justify-center shrink-0">
            <Bike className="h-5 w-5 text-[#EB9C53]" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black tracking-tight truncate">
                EL CATADOR. Pilotos
              </span>
              {isTracking && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300 shrink-0">
                  <Navigation className="h-2.5 w-2.5 animate-pulse" strokeWidth={2} />
                  GPS
                </span>
              )}
              {wakeLockActive && (
                <span
                  title="Pantalla fija activa (Wake Lock)"
                  className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-extrabold text-[#EB9C53] shrink-0"
                >
                  <Sun className="h-2.5 w-2.5" strokeWidth={2} />
                  Activa
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 truncate font-medium">
              Piloto: <strong className="text-white">{driverName}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Actualizar pedidos"
            className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} strokeWidth={1.8} />
          </button>
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <User className="h-4 w-4" strokeWidth={1.8} />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Cerrar sesión"
            className="h-10 w-10 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 flex items-center justify-center text-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </header>
  );
}
