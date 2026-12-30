'use client';

import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  DriverActiveOrderCard,
  DriverAvailableOrdersList,
  DriverHistoryList,
  DriverTopHeader,
} from '@/components/repartidor';
import { useDriverConsole } from '@/hooks/useDriverConsole';
import { useDriverLocationTracker } from '@/hooks/useDriverLocationTracker';
import { cn } from '@/lib/utils';

export default function RepartidorPortalPage() {
  const {
    board,
    driverName,
    loading,
    refreshing,
    busyOrderId,
    activeTab,
    setActiveTab,
    errorMsg,
    successMsg,
    refreshBoard,
    claimOrder,
    markOrderStatus,
  } = useDriverConsole();

  const tracker = useDriverLocationTracker({
    activeOrderId: board.activeOrder?.id ?? null,
    shouldTrack: board.activeOrder?.estado_pedido === 'en_camino',
  });

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F8FA] flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="h-8 w-8 animate-spin text-[#0016C2]" strokeWidth={1.8} />
        <p className="text-xs font-bold text-slate-600">Cargando panel de piloto...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-10">
      <DriverTopHeader
        driverName={driverName}
        isTracking={tracker.isTracking}
        wakeLockActive={tracker.wakeLockActive}
        refreshing={refreshing}
        onRefresh={refreshBoard}
      />

      <main className="max-w-3xl mx-auto px-3.5 py-4 space-y-4">
        {errorMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Pestañas de navegación del piloto */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white border border-slate-200 p-1.5 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('activo')}
            className={cn(
              'min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
              activeTab === 'activo'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            <span>En Curso</span>
            {board.activeOrder && (
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('disponibles')}
            className={cn(
              'min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer tabular-nums',
              activeTab === 'disponibles'
                ? 'bg-[#0016C2] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            <span>Disponibles</span>
            <span
              className={cn(
                'px-1.5 py-0.5 rounded-full text-[10px] font-black',
                activeTab === 'disponibles'
                  ? 'bg-white/20 text-white'
                  : 'bg-amber-100 text-[#B6683E]'
              )}
            >
              {board.availableOrders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('historial')}
            className={cn(
              'min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer tabular-nums',
              activeTab === 'historial'
                ? 'bg-[#0F172A] text-white'
                : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            <span>Entregados ({board.recentDelivered.length})</span>
          </button>
        </div>

        {activeTab === 'activo' && (
          <DriverActiveOrderCard
            order={board.activeOrder}
            busyOrderId={busyOrderId}
            isTracking={tracker.isTracking}
            trackingPaused={tracker.trackingPaused}
            wakeLockActive={tracker.wakeLockActive}
            wakeLockSupported={tracker.wakeLockSupported}
            lastCoords={tracker.lastCoords}
            gpsError={tracker.gpsError}
            onToggleTrackingPause={tracker.toggleTrackingPause}
            onForcePing={tracker.forcePing}
            onMarkStatus={markOrderStatus}
          />
        )}

        {activeTab === 'disponibles' && (
          <DriverAvailableOrdersList
            orders={board.availableOrders}
            hasActiveOrder={Boolean(board.activeOrder)}
            busyOrderId={busyOrderId}
            onClaimOrder={claimOrder}
          />
        )}

        {activeTab === 'historial' && (
          <DriverHistoryList orders={board.recentDelivered} />
        )}
      </main>
    </div>
  );
}
