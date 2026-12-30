'use client';

import { useState } from 'react';
import { Bike, CheckCircle2, Clock, Megaphone, Phone, UserCheck, UserMinus } from 'lucide-react';
import { OrderLiveDriverMap } from '@/components/orders/OrderLiveDriverMap';
import { cn } from '@/lib/utils';
import type { PedidoConDetalles, RepartidorResumen } from '@/types/supabase';

interface AdminOrderDispatchPanelProps {
  order: PedidoConDetalles;
  drivers: RepartidorResumen[];
  isUpdating: boolean;
  dispatchError: string | null;
  onUpdateDispatch: (payload: {
    requiere_piloto?: boolean;
    repartidor_id?: string | null;
  }) => Promise<void>;
}

export function AdminOrderDispatchPanel({
  order,
  drivers,
  isUpdating,
  dispatchError,
  onUpdateDispatch,
}: AdminOrderDispatchPanelProps) {
  const [selectedDriverId, setSelectedDriverId] = useState('');

  if (order.tipo_entrega !== 'delivery' || order.estado_pedido === 'cancelado') {
    return null;
  }

  const assignedDriver =
    order.repartidor ||
    drivers.find((d) => d.id === order.repartidor_id) ||
    null;
  const isWaitingInPool = Boolean(order.requiere_piloto && !order.repartidor_id);
  const isFinished = order.estado_pedido === 'entregado';

  const handleAssignSelected = async () => {
    if (!selectedDriverId || isUpdating) return;
    await onUpdateDispatch({ repartidor_id: selectedDriverId, requiere_piloto: true });
    setSelectedDriverId('');
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-[#0F172A] text-[#EB9C53] flex items-center justify-center shrink-0">
              <Bike className="h-4 w-4" strokeWidth={1.8} />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900">
                Despacho de Piloto (Repartidor)
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                {order.repartidor_id
                  ? 'Piloto asignado al pedido'
                  : isWaitingInPool
                  ? 'Publicado en la cola de pilotos disponibles'
                  : 'Solicita un piloto o asígnalo directamente por nombre'}
              </p>
            </div>
          </div>

          {!order.repartidor_id && !isFinished && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUpdateDispatch({ requiere_piloto: !isWaitingInPool })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl min-h-[38px] px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50',
                isWaitingInPool
                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                  : 'bg-[#0016C2] hover:bg-[#001754] text-white'
              )}
            >
              <Megaphone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{isWaitingInPool ? 'Cancelar Solicitud' : 'Solicitar Piloto'}</span>
            </button>
          )}
        </div>

        {dispatchError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
            {dispatchError}
          </div>
        )}

        {isWaitingInPool && !order.repartidor_id && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
            <Clock className="h-4 w-4 text-amber-600 animate-pulse shrink-0" />
            <span>Esperando que un piloto disponible agarre este pedido desde su portal...</span>
          </div>
        )}

        {!order.repartidor_id && !isFinished ? (
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              disabled={isUpdating}
              aria-label="Seleccionar piloto por nombre"
              className="flex-1 min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0016C2]"
            >
              <option value="">
                {drivers.length === 0
                  ? 'No hay usuarios con rol Piloto registrados'
                  : 'Asignar piloto directamente por nombre...'}
              </option>
              {drivers.map((driver) => (
                <option
                  key={driver.id}
                  value={driver.id}
                  disabled={Boolean(driver.activo_en_ruta)}
                >
                  {driver.nombre}
                  {driver.activo_en_ruta
                    ? ` (En ruta con #${driver.pedido_activo_numero})`
                    : ' (Disponible)'}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedDriverId || isUpdating}
              onClick={handleAssignSelected}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-[#001754] disabled:bg-slate-200 disabled:text-slate-400 text-white min-h-[40px] px-4 text-xs font-extrabold transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <UserCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Asignar</span>
            </button>
          </div>
        ) : order.repartidor_id ? (
          <div className="rounded-xl border border-slate-200 bg-white p-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {assignedDriver?.nombre || 'Piloto Asignado'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {order.asignado_at
                  ? `Tomado: ${new Date(order.asignado_at).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}`
                  : 'Asignado'}
                {order.en_camino_at
                  ? ` · Salió: ${new Date(order.en_camino_at).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}`
                  : ''}
                {order.entregado_at
                  ? ` · Entregó: ${new Date(order.entregado_at).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' })}`
                  : ''}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {assignedDriver?.telefono && (
                <a
                  href={`tel:${assignedDriver.telefono.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-800"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0016C2]" />
                  <span>Llamar</span>
                </a>
              )}
              {!isFinished && (
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => onUpdateDispatch({ repartidor_id: null, requiere_piloto: false })}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-bold text-rose-700 cursor-pointer disabled:opacity-50"
                >
                  <UserMinus className="h-3.5 w-3.5" />
                  <span>Liberar</span>
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>

      <OrderLiveDriverMap order={order} />
    </div>
  );
}
