'use client';

import React from 'react';
import { Inbox, Search } from 'lucide-react';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { EstadoPedido, PedidoConDetalles } from '@/types';
import { cn } from '@/lib/utils';
import { AdminOrderQueueRow } from './pedidos/AdminOrderQueueRow';

export type OrderQueueFilter = 'todos' | 'pago_pendiente' | EstadoPedido;

interface AdminOrderQueueProps {
  orders: PedidoConDetalles[];
  selectedOrderId: string | null;
  onSelectOrder: (order: PedidoConDetalles) => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  statusFilter: OrderQueueFilter;
  onStatusFilterChange: (filter: OrderQueueFilter) => void;
}

const QUEUE_TABS: { key: OrderQueueFilter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'pago_pendiente', label: 'Por verificar' },
  { key: 'preparando', label: 'Bodegón' },
  { key: 'en_camino', label: 'En Ruta' },
  { key: 'entregado', label: 'Entregados' },
];

export function AdminOrderQueue({
  orders,
  selectedOrderId,
  onSelectOrder,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: AdminOrderQueueProps) {
  const [now] = React.useState(() => Date.now());

  const countForTab = (key: OrderQueueFilter) => {
    if (key === 'todos') return orders.length;
    if (key === 'pago_pendiente') {
      return orders.filter((o) => o.estado_pedido !== 'cancelado' && o.estado_pago === 'pendiente').length;
    }
    return orders.filter((o) => o.estado_pedido === key).length;
  };

  const filtered = orders.filter((o) => {
    const matchStatus =
      statusFilter === 'todos'
        ? true
        : statusFilter === 'pago_pendiente'
        ? o.estado_pedido !== 'cancelado' && o.estado_pago === 'pendiente'
        : o.estado_pedido === statusFilter;

    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      (o.numero_orden || '').toLowerCase().includes(q) ||
      (o.cliente_nombre || '').toLowerCase().includes(q) ||
      (o.cliente_telefono || '').includes(searchTerm.trim()) ||
      Boolean(o.cliente_cedula && o.cliente_cedula.toLowerCase().includes(q));

    return matchStatus && matchSearch;
  });

  return (
    <div className="flex flex-col min-w-0 h-[calc(100vh-240px)] min-h-[480px] xl:h-[calc(100vh-210px)] rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-2xs">
      <div className="p-3.5 border-b border-slate-200/80 bg-slate-50/70 space-y-2.5 shrink-0 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 tabular-nums truncate">
            Cola de Órdenes <span className="text-slate-400 font-semibold">({filtered.length})</span>
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>En vivo</span>
          </span>
        </div>

        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Buscar cliente, cédula o #orden..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full truncate min-h-[40px] rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#0F172A]/10"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 tabular-nums">
          {QUEUE_TABS.map((tab) => {
            const count = countForTab(tab.key);
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onStatusFilterChange(tab.key)}
                className={cn(
                  'whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                  isActive ? 'bg-[#0F172A] text-white' : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              isCompact
              icon={<Inbox className="h-8 w-8 text-slate-400" strokeWidth={1.5} />}
              title="Sin órdenes en este filtro"
              description="Cambia el filtro superior o limpia la búsqueda para ver otras órdenes."
            />
          </div>
        ) : (
          filtered.map((order) => (
            <AdminOrderQueueRow
              key={order.id}
              order={order}
              isSelected={order.id === selectedOrderId}
              nowMs={now}
              onSelect={onSelectOrder}
            />
          ))
        )}
      </div>
    </div>
  );
}
