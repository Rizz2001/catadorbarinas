'use client';

import { Clock } from 'lucide-react';
import type { StoreScheduleStatus } from '@/lib/schedule';

interface StoreClosedBannerProps {
  schedule: StoreScheduleStatus;
  compact?: boolean;
}

/**
 * Aviso visible cuando el cliente accede fuera del horario operativo (8:00 AM - 8:40 PM).
 */
export function StoreClosedBanner({ schedule, compact = false }: StoreClosedBannerProps) {
  if (schedule.isOpen) return null;

  if (compact) {
    return (
      <div
        role="status"
        className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[11px] text-amber-950"
      >
        <Clock className="h-3.5 w-3.5 text-amber-700 shrink-0 mt-0.5" strokeWidth={1.75} />
        <span>
          <strong>Fuera de horario ({schedule.currentCaracasTime}).</strong> Pedidos solo de{' '}
          {schedule.openTimeLabel} a {schedule.closeTimeLabel}.
        </span>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 shadow-2xs"
    >
      <div className="h-9 w-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
        <Clock className="h-4 w-4 text-amber-700" strokeWidth={1.75} />
      </div>
      <div className="space-y-1 min-w-0">
        <p className="font-bold text-sm text-amber-950">
          Tienda cerrada temporalmente ({schedule.currentCaracasTime} · Hora Barinas)
        </p>
        <p className="text-xs text-amber-900 leading-relaxed">{schedule.closedMessage}</p>
      </div>
    </div>
  );
}
