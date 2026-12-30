'use client';

import { Navigation, Pause, Play, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DriverCoordsSnapshot } from '@/hooks/useDriverLocationTracker';

interface DriverGpsStatusCardProps {
  isEnCamino: boolean;
  isTracking: boolean;
  trackingPaused: boolean;
  wakeLockActive: boolean;
  wakeLockSupported: boolean;
  lastCoords: DriverCoordsSnapshot | null;
  gpsError: string | null;
  onToggleTrackingPause: () => void;
  onForcePing: () => void;
}

export function DriverGpsStatusCard({
  isEnCamino,
  isTracking,
  trackingPaused,
  wakeLockActive,
  wakeLockSupported,
  lastCoords,
  gpsError,
  onToggleTrackingPause,
  onForcePing,
}: DriverGpsStatusCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Navigation
            className={cn(
              'h-4 w-4',
              isTracking ? 'text-emerald-600 animate-pulse' : 'text-slate-400'
            )}
            strokeWidth={2}
          />
          <span className="text-xs font-black text-slate-900">
            {isTracking
              ? 'GPS Transmitiendo en Tiempo Real'
              : isEnCamino
              ? 'Transmisión GPS Pausada'
              : 'GPS listo (se activa al marcar "En camino")'}
          </span>
        </div>
        {wakeLockSupported && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border',
              wakeLockActive
                ? 'bg-amber-50 border-amber-200 text-[#B6683E]'
                : 'bg-slate-100 border-slate-200 text-slate-500'
            )}
          >
            <Sun className="h-3 w-3" strokeWidth={2} />
            {wakeLockActive ? 'Pantalla fija (Wake Lock)' : 'Wake Lock en espera'}
          </span>
        )}
      </div>

      {lastCoords && (
        <p className="text-[11px] font-mono text-slate-500 tabular-nums">
          Último punto: {lastCoords.lat}, {lastCoords.lng}
          {lastCoords.accuracy ? ` (±${lastCoords.accuracy}m)` : ''} ·{' '}
          {new Date(lastCoords.updatedAt).toLocaleTimeString('es-VE')}
        </p>
      )}

      {gpsError && (
        <p className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs font-bold text-rose-700">
          {gpsError}
        </p>
      )}

      {isEnCamino && (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleTrackingPause}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-[#F7F8FA] hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {trackingPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-600" />
                <span>Reanudar GPS</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-amber-600" />
                <span>Pausar GPS</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onForcePing}
            className="min-h-[42px] rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#00227B] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Enviar Ubicación Ahora</span>
          </button>
        </div>
      )}
    </section>
  );
}
