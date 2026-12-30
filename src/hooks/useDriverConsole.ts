'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { PedidoConDetalles } from '@/types/supabase';
import type { DriverBoardData } from '@/services/repartidor.service';

export type DriverBoardTab = 'activo' | 'disponibles' | 'historial';

export function useDriverConsole() {
  const [board, setBoard] = useState<DriverBoardData>({
    activeOrder: null,
    availableOrders: [],
    recentDelivered: [],
  });
  const [driverName, setDriverName] = useState<string>('Piloto');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DriverBoardTab>('disponibles');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const prevActiveIdRef = useRef<string | null>(null);

  const loadBoard = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setRefreshing(true);

    try {
      const res = await fetch('/api/repartidor/pedidos', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo cargar la cola de entregas.');
        return;
      }

      const nextBoard: DriverBoardData = {
        activeOrder: (data.activeOrder as PedidoConDetalles | null) ?? null,
        availableOrders: Array.isArray(data.availableOrders) ? data.availableOrders : [],
        recentDelivered: Array.isArray(data.recentDelivered) ? data.recentDelivered : [],
      };
      setBoard(nextBoard);
      setErrorMsg(null);

      const prevActiveId = prevActiveIdRef.current;
      const nextActiveId = nextBoard.activeOrder?.id ?? null;
      prevActiveIdRef.current = nextActiveId;

      if (nextActiveId && nextActiveId !== prevActiveId) {
        setActiveTab('activo');
        if (!isInitial) {
          setSuccessMsg(
            `Pedido #${nextBoard.activeOrder?.numero_orden || ''} asignado a tu ruta.`
          );
        }
      }
    } catch {
      setErrorMsg('Error de conexión cargando tus pedidos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    async function initDriver() {
      try {
        const [{ data: { session } }, { data: { user } }] = await Promise.all([
          supabase.auth.getSession(),
          supabase.auth.getUser(),
        ]);

        if (session?.access_token) {
          supabase.realtime.setAuth(session.access_token);
        }

        if (user && active) {
          const { data: perfil } = await supabase
            .from('perfiles')
            .select('nombre')
            .eq('id', user.id)
            .maybeSingle();
          const nombre = (perfil as { nombre?: string } | null)?.nombre;
          if (nombre && active) setDriverName(nombre);
        }
      } catch {
        // Continuar con nombre por defecto
      }

      if (!active) return;
      await loadBoard(true);

      if (!active) return;
      channel = supabase
        .channel('repartidor-pedidos-live')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'pedidos' },
          () => {
            void loadBoard(false);
          }
        )
        .subscribe();
    }

    void initDriver();

    return () => {
      active = false;
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [loadBoard]);

  const claimOrder = async (orderId: string) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/repartidor/pedidos/${orderId}/claim`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo tomar el pedido.');
        await loadBoard(false);
        return;
      }

      setSuccessMsg(`¡Pedido #${data.order?.numero_orden || ''} asignado a ti!`);
      setActiveTab('activo');
      await loadBoard(false);
    } catch {
      setErrorMsg('Error de red al intentar agarrar el pedido.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const markOrderStatus = async (
    orderId: string,
    nextStatus: 'en_camino' | 'entregado'
  ) => {
    setBusyOrderId(orderId);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/repartidor/pedidos/${orderId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado_pedido: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo actualizar el estado del pedido.');
        return;
      }

      if (nextStatus === 'en_camino') {
        setSuccessMsg('Estado marcado como En Camino. GPS y pantalla activa iniciados.');
      } else {
        setSuccessMsg('¡Pedido marcado como Entregado! Ya puedes tomar otro pedido.');
        setActiveTab('disponibles');
      }
      await loadBoard(false);
    } catch {
      setErrorMsg('Error de red actualizando estado del pedido.');
    } finally {
      setBusyOrderId(null);
    }
  };

  return {
    board,
    driverName,
    loading,
    refreshing,
    busyOrderId,
    activeTab,
    setActiveTab,
    errorMsg,
    successMsg,
    clearMessages: () => {
      setErrorMsg(null);
      setSuccessMsg(null);
    },
    refreshBoard: () => loadBoard(false),
    claimOrder,
    markOrderStatus,
  };
}
