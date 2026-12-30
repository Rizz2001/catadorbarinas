'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { EstadoPago, EstadoPedido, PedidoConDetalles, RepartidorResumen } from '@/types';
import { type OrderQueueFilter } from '@/components/admin';
import {
  ADMIN_MESSAGE_INSERTED_EVENT,
  ADMIN_ORDER_INSERTED_EVENT,
  getAdminAlertsPreference,
  setAdminAlertsPreference,
  soundFx,
  triggerNewOrderAlert,
} from '@/lib/sound';

export function useAdminOrdersConsole() {
  const [orders, setOrders] = useState<PedidoConDetalles[]>([]);
  const [drivers, setDrivers] = useState<RepartidorResumen[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<PedidoConDetalles | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderQueueFilter>('todos');
  const [isUpdating, setIsUpdating] = useState(false);
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | null>(null);
  const [mobileViewOpen, setMobileViewOpen] = useState(false);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<'detalle' | 'chat'>('detalle');

  const loadDrivers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/repartidores', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.drivers)) setDrivers(data.drivers);
    } catch {
      // Silenciar fallo transitorio
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const [res] = await Promise.all([fetch('/api/pedidos', { cache: 'no-store' }), loadDrivers()]);
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data.orders)) return;
      setOrders(data.orders);
      setSelectedOrder((curr) =>
        curr ? data.orders.find((o: PedidoConDetalles) => o.id === curr.id) || data.orders[0] || null : data.orders[0] || null
      );
    } catch (err) {
      console.warn('Error cargando órdenes en consola admin:', err);
    }
  }, [loadDrivers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSoundEnabled(getAdminAlertsPreference());
      if (typeof window !== 'undefined' && 'Notification' in window) setNotificationPermission(window.Notification.permission);
      void loadOrders();
    }, 0);
    const handleOrderChange = () => { void loadOrders(); };
    const handleClientMessage = (event: Event) => {
      const pedidoId = (event as CustomEvent<{ pedido_id?: string }>).detail?.pedido_id;
      if (!pedidoId) return;
      setOrders((prev) => prev.map((o) => (o.id === pedidoId ? { ...o, mensajes_no_leidos: (o.mensajes_no_leidos || 0) + 1 } : o)));
      setSelectedOrder((prev) => (prev && prev.id === pedidoId ? { ...prev, mensajes_no_leidos: (prev.mensajes_no_leidos || 0) + 1 } : prev));
    };
    window.addEventListener(ADMIN_ORDER_INSERTED_EVENT, handleOrderChange);
    window.addEventListener(ADMIN_MESSAGE_INSERTED_EVENT, handleClientMessage);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(ADMIN_ORDER_INSERTED_EVENT, handleOrderChange);
      window.removeEventListener(ADMIN_MESSAGE_INSERTED_EVENT, handleClientMessage);
    };
  }, [loadOrders]);

  const ensureBrowserPermission = async () => {
    await soundFx.unlockAudioContext();
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
      const perm = await window.Notification.requestPermission();
      setNotificationPermission(perm);
      return true;
    }
    return false;
  };

  const handleToggleAlerts = async () => {
    const requested = await ensureBrowserPermission();
    const next = requested ? true : !soundEnabled;
    setSoundEnabled(next);
    setAdminAlertsPreference(next);
    if (next) soundFx.playOrderAlert();
  };

  const handleTestAlert = async () => {
    await ensureBrowserPermission();
    setSoundEnabled(true);
    setAdminAlertsPreference(true);
    triggerNewOrderAlert({ numeroOrden: 'TEST-001', clienteNombre: 'Prueba de Sistema', montoUsdFormatted: '$25.00', pedidoId: 'test-alert' });
  };

  const kpis = useMemo(() => {
    const valid = orders.filter((o) => o.estado_pedido !== 'cancelado');
    return {
      receivedCount: orders.filter((o) => o.estado_pedido === 'recibido').length,
      pendingPayCount: valid.filter((o) => o.estado_pago === 'pendiente').length,
      activeDispatchCount: orders.filter((o) => o.estado_pedido === 'preparando' || o.estado_pedido === 'en_camino').length,
      deliveredCount: orders.filter((o) => o.estado_pedido === 'entregado').length,
      revenueUsd: Number(valid.reduce((acc, o) => acc + Number(o.total_usd || 0), 0).toFixed(2)),
      revenueVes: Number(valid.reduce((acc, o) => acc + Number(o.total_ves || 0), 0).toFixed(2)),
    };
  }, [orders]);

  const handleUpdateStatus = async (estadoPedido?: EstadoPedido, estadoPago?: EstadoPago) => {
    if (!selectedOrder) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/pedidos/${selectedOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado_pedido: estadoPedido, estado_pago: estadoPago }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.order) {
          setSelectedOrder(data.order);
          setOrders((prev) => prev.map((o) => (o.id === data.order.id ? { ...o, ...data.order } : o)));
        }
        await loadDrivers();
      }
    } catch (err) {
      console.error('Error actualizando pedido:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateDispatch = async (payload: {
    requiere_piloto?: boolean;
    repartidor_id?: string | null;
  }) => {
    if (!selectedOrder) return;
    setIsUpdating(true);
    setDispatchError(null);
    try {
      const res = await fetch(`/api/pedidos/${selectedOrder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setDispatchError(data.error || 'No se pudo actualizar el despacho del piloto.');
        return;
      }
      if (data.order) {
        setSelectedOrder(data.order);
        setOrders((prev) => prev.map((o) => (o.id === data.order.id ? { ...o, ...data.order } : o)));
      }
      await loadDrivers();
    } catch {
      setDispatchError('Error de conexión actualizando piloto.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/pedidos/${orderId}`, { method: 'DELETE' });
      if (!res.ok) return;
      setOrders((prev) => {
        const updated = prev.filter((o) => o.id !== orderId);
        setSelectedOrder((curr) => (curr?.id === orderId ? updated[0] || null : curr));
        return updated;
      });
      setMobileViewOpen(false);
      await loadDrivers();
    } catch (err) {
      console.error('Error eliminando pedido:', err);
    }
  };

  const clearUnreadForOrder = (orderId: string) => {
    setSelectedOrder((prev) => (prev && prev.id === orderId ? { ...prev, mensajes_no_leidos: 0 } : prev));
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, mensajes_no_leidos: 0 } : o)));
  };

  const handleSelectOrder = (ord: PedidoConDetalles) => {
    setSelectedOrder(ord);
    setDispatchError(null);
    setMobileViewOpen(true);
    setActiveWorkspaceTab('detalle');
    clearUnreadForOrder(ord.id);
  };

  const handleWorkspaceTabChange = (val: string) => {
    const nextTab = val as 'detalle' | 'chat';
    setActiveWorkspaceTab(nextTab);
    if (nextTab === 'chat' && selectedOrder) clearUnreadForOrder(selectedOrder.id);
  };

  return {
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
  };
}
