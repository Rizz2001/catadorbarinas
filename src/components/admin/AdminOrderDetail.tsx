'use client';

import { useState } from 'react';
import { ArrowLeft, Phone, Trash2 } from 'lucide-react';
import { EstadoPago, EstadoPedido, PedidoConDetalles, RepartidorResumen } from '@/types';
import { formatUsd, formatVes } from '@/lib/currency';
import { DeleteOrderModal } from './DeleteOrderModal';
import { AdminOrderStatusStepper } from './pedidos/AdminOrderStatusStepper';
import { AdminOrderPaymentProofSection } from './pedidos/AdminOrderPaymentProofSection';
import { AdminOrderItemsLogistics } from './pedidos/AdminOrderItemsLogistics';
import { AdminOrderDispatchPanel } from './pedidos/AdminOrderDispatchPanel';

interface AdminOrderDetailProps {
  order: PedidoConDetalles | null;
  drivers: RepartidorResumen[];
  dispatchError: string | null;
  onUpdateStatus: (estadoPedido?: EstadoPedido, estadoPago?: EstadoPago) => Promise<void>;
  onUpdateDispatch: (payload: { requiere_piloto?: boolean; repartidor_id?: string | null }) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  isUpdating: boolean;
  onBackToList?: () => void;
}

export function AdminOrderDetail({
  order,
  drivers,
  dispatchError,
  onUpdateStatus,
  onUpdateDispatch,
  onDeleteOrder,
  isUpdating,
  onBackToList,
}: AdminOrderDetailProps) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!order) {
    return (
      <div className="flex h-[480px] xl:h-[calc(100vh-270px)] items-center justify-center rounded-2xl border border-slate-200/90 bg-white p-8 text-center text-sm font-medium text-slate-400">
        Selecciona un pedido de la lista para gestionar su pago, facturación y entrega.
      </div>
    );
  }

  const handleConfirmDelete = async () => {
    try {
      setIsDeleting(true);
      await onDeleteOrder(order.id);
      setShowDeleteModal(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const cleanPhone = (order.cliente_telefono || '').replace(/\D/g, '');
  const waUrl = cleanPhone.length >= 10 ? `https://wa.me/58${cleanPhone.slice(-10)}` : null;

  return (
    <div className="flex flex-col min-w-0 rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs">
      <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50/80 space-y-3 shrink-0 min-w-0">
        {onBackToList && (
          <button
            type="button"
            onClick={onBackToList}
            className="xl:hidden flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-800 font-extrabold text-xs w-full transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Volver a la Lista de Pedidos</span>
          </button>
        )}

        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-black text-slate-900 tabular-nums">Orden #{order.numero_orden}</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-[#0F172A]/10 text-[#0F172A]">
                {order.tipo_entrega === 'delivery' ? 'Delivery Barinas' : 'Pick-Up Bodegón'}
              </span>
            </div>
            <p className="text-sm font-extrabold text-slate-800 mt-0.5">{order.cliente_nombre}</p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Cédula / RIF: {order.cliente_cedula || 'No indicada'}</p>
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white min-h-[38px] px-3 py-1.5 font-bold text-xs shadow-2xs transition-colors"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                <span>WhatsApp</span>
              </a>
            )}
            <div className="text-right tabular-nums shrink-0">
              <span className="text-lg font-black text-[#0F172A] block leading-none">{formatUsd(order.total_usd)}</span>
              <span className="text-xs font-bold text-slate-600 block mt-1">{formatVes(order.total_ves)}</span>
            </div>
          </div>
        </div>

        <AdminOrderStatusStepper
          order={order}
          isUpdating={isUpdating}
          onUpdateStatus={(estadoPedido) => onUpdateStatus(estadoPedido)}
        />
      </div>

      <div className="p-3.5 sm:p-4 space-y-4 text-xs min-w-0">
        <AdminOrderPaymentProofSection
          order={order}
          isUpdating={isUpdating}
          onUpdatePagoStatus={(estadoPago) => onUpdateStatus(undefined, estadoPago)}
        />

        <AdminOrderDispatchPanel
          order={order}
          drivers={drivers}
          isUpdating={isUpdating}
          dispatchError={dispatchError}
          onUpdateDispatch={onUpdateDispatch}
        />

        <AdminOrderItemsLogistics order={order} />

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Eliminar Pedido</span>
          </button>
        </div>

        <DeleteOrderModal
          orderNumber={order.numero_orden}
          isOpen={showDeleteModal}
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      </div>
    </div>
  );
}
