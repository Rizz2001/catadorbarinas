'use client';

import { useState } from 'react';
import { ArrowLeft, FileText, MessageSquare } from 'lucide-react';
import { AdminOrderQueue, AdminOrderDetail, QuickDeliveryCalculatorModal } from '@/components/admin';
import { ADMIN_QUICK_REPLIES, AdminPedidosHeaderKpis } from '@/components/admin/pedidos/AdminPedidosHeaderKpis';
import { AdminOrderChatPanel } from '@/components/admin/pedidos/AdminOrderChatPanel';
import { SegmentedControl, SegmentedControlItem } from '@/components/admin/ui';
import { useAdminOrdersConsole } from '@/hooks/useAdminOrdersConsole';
import { cn } from '@/lib/utils';

export default function AdminPedidosCommandCenterPage() {
  const [deliveryCalcOpen, setDeliveryCalcOpen] = useState(false);
  const {
    orders,
    drivers,
    selectedOrder,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    isUpdating,
    dispatchError,
    soundEnabled,
    notificationPermission,
    mobileViewOpen,
    setMobileViewOpen,
    activeWorkspaceTab,
    kpis,
    loadOrders,
    handleToggleAlerts,
    handleTestAlert,
    handleUpdateStatus,
    handleUpdateDispatch,
    handleDeleteOrder,
    handleSelectOrder,
    handleWorkspaceTabChange,
  } = useAdminOrdersConsole();

  const unreadCount = selectedOrder?.mensajes_no_leidos || 0;

  return (
    <main className="px-4 sm:px-5 2xl:px-6 pt-4 sm:pt-6 pb-8 space-y-4 max-w-[1680px] mx-auto min-w-0">
      <AdminPedidosHeaderKpis
        totalOrdersCount={orders.length}
        kpis={kpis}
        activeFilter={statusFilter}
        onFilterChange={setStatusFilter}
        soundEnabled={soundEnabled}
        notificationPermission={notificationPermission}
        onToggleSound={handleToggleAlerts}
        onTestAlert={handleTestAlert}
        onOpenDeliveryCalc={() => setDeliveryCalcOpen(true)}
        onSync={loadOrders}
      />

      {mobileViewOpen && selectedOrder && (
        <div className="xl:hidden space-y-2.5">
          <button
            type="button"
            onClick={() => setMobileViewOpen(false)}
            className="flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] w-full rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-2xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>Volver a la cola ({orders.length})</span>
          </button>
          <SegmentedControl layout="fill" label={`Vista de orden #${selectedOrder.numero_orden}`} value={activeWorkspaceTab} onChange={handleWorkspaceTabChange}>
            <SegmentedControlItem value="detalle" label="Detalle y Despacho" icon={<FileText className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />} />
            <SegmentedControlItem
              value="chat"
              label="Chat en Vivo"
              icon={
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  {unreadCount > 0 && <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">{unreadCount}</span>}
                </span>
              }
            />
          </SegmentedControl>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[310px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)_340px] gap-4 items-start">
        <div className={cn('min-w-0 xl:row-span-2 xl:sticky xl:top-4', !mobileViewOpen || !selectedOrder ? 'block' : 'hidden xl:block')}>
          <AdminOrderQueue
            orders={orders}
            selectedOrderId={selectedOrder?.id || null}
            onSelectOrder={handleSelectOrder}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
          />
        </div>

        {selectedOrder && (
          <div className="hidden xl:block 2xl:hidden xl:col-start-2">
            <SegmentedControl layout="fill" label={`Vista de orden #${selectedOrder.numero_orden}`} value={activeWorkspaceTab} onChange={handleWorkspaceTabChange}>
              <SegmentedControlItem value="detalle" label="Detalle y Despacho" icon={<FileText className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />} />
              <SegmentedControlItem
                value="chat"
                label="Chat en Vivo"
                icon={
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    {unreadCount > 0 && <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white">{unreadCount}</span>}
                  </span>
                }
              />
            </SegmentedControl>
          </div>
        )}

        <div className={cn('min-w-0 xl:col-start-2', mobileViewOpen && selectedOrder && activeWorkspaceTab === 'detalle' ? 'block' : activeWorkspaceTab === 'detalle' ? 'hidden xl:block' : 'hidden 2xl:block')}>
          <AdminOrderDetail
            order={selectedOrder}
            drivers={drivers}
            dispatchError={dispatchError}
            onUpdateStatus={handleUpdateStatus}
            onUpdateDispatch={handleUpdateDispatch}
            onDeleteOrder={handleDeleteOrder}
            isUpdating={isUpdating}
          />
        </div>

        <div className={cn('min-w-0 xl:col-start-2 2xl:col-start-3 2xl:row-start-1 2xl:row-span-2 2xl:sticky 2xl:top-4', mobileViewOpen && selectedOrder && activeWorkspaceTab === 'chat' ? 'block' : activeWorkspaceTab === 'chat' ? 'hidden xl:block' : 'hidden 2xl:block')}>
          <AdminOrderChatPanel order={selectedOrder} quickReplies={ADMIN_QUICK_REPLIES} />
        </div>
      </div>

      <QuickDeliveryCalculatorModal isOpen={deliveryCalcOpen} onClose={() => setDeliveryCalcOpen(false)} />
    </main>
  );
}
