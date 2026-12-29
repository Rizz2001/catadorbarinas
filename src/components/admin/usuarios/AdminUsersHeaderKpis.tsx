'use client';

import { RefreshCw, Search } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

export type UserDirectoryFilter =
  | 'todos'
  | 'cliente'
  | 'admin'
  | 'repartidor'
  | 'suspendido'
  | 'duplicados';

export interface UserRoleStats {
  total: number;
  clientes: number;
  admins: number;
  repartidores: number;
  suspendidos: number;
  duplicados: number;
}

interface AdminUsersHeaderKpisProps {
  stats: UserRoleStats;
  activeFilter: UserDirectoryFilter;
  onFilterChange: (filter: UserDirectoryFilter) => void;
  searchTerm: string;
  onSearchChange: (val: string) => void;
  loading: boolean;
  onRefresh: () => void;
}

const FILTER_TABS: { key: UserDirectoryFilter; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'cliente', label: 'Clientes' },
  { key: 'admin', label: 'Admins' },
  { key: 'repartidor', label: 'Repartidores' },
  { key: 'suspendido', label: 'Suspendidos' },
  { key: 'duplicados', label: 'Duplicados' },
];

/**
 * Cabecera operativa, buscador y KPIs interactivos del módulo de Usuarios.
 */
export function AdminUsersHeaderKpis({
  stats,
  activeFilter,
  onFilterChange,
  searchTerm,
  onSearchChange,
  loading,
  onRefresh,
}: AdminUsersHeaderKpisProps) {
  const kpiCards: {
    label: string;
    value: number;
    sub: string;
    dotClass: string;
    valueClass: string;
    filterKey: UserDirectoryFilter;
  }[] = [
    {
      label: 'Cuentas Registradas',
      value: stats.total,
      sub: 'perfiles totales',
      dotClass: 'bg-slate-400',
      valueClass: 'text-slate-900',
      filterKey: 'todos',
    },
    {
      label: 'Clientes',
      value: stats.clientes,
      sub: 'compradores',
      dotClass: 'bg-catador-blue',
      valueClass: 'text-catador-blue',
      filterKey: 'cliente',
    },
    {
      label: 'Administradores',
      value: stats.admins,
      sub: `${stats.repartidores} repartidores`,
      dotClass: 'bg-emerald-500',
      valueClass: 'text-emerald-700',
      filterKey: 'admin',
    },
    {
      label: 'Suspendidas',
      value: stats.suspendidos,
      sub: 'inhabilitadas',
      dotClass: 'bg-rose-500',
      valueClass: 'text-rose-600',
      filterKey: 'suspendido',
    },
  ];

  const countForTab = (key: UserDirectoryFilter) => {
    if (key === 'todos') return stats.total;
    if (key === 'cliente') return stats.clientes;
    if (key === 'admin') return stats.admins;
    if (key === 'repartidor') return stats.repartidores;
    if (key === 'duplicados') return stats.duplicados;
    return stats.suspendidos;
  };

  return (
    <>
      <AdminPageHeader
        section="Usuarios"
        title="Gestión de Usuarios y Roles"
        description="Control de clientes verificados, permisos del CMS y repartidores."
        actions={
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white min-h-[36px] px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} strokeWidth={1.75} />
            <span>Actualizar</span>
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-slate-200/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 overflow-hidden">
        {kpiCards.map((kpi) => {
          const isSelected = activeFilter === kpi.filterKey;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onFilterChange(kpi.filterKey)}
              className={cn(
                'px-4 py-3 text-left transition-colors cursor-pointer',
                isSelected ? 'bg-slate-50 ring-1 ring-inset ring-[#0F172A]/20' : 'hover:bg-slate-50/70'
              )}
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <span className={`h-1.5 w-1.5 rounded-full ${kpi.dotClass}`} />
                <span>{kpi.label}</span>
              </span>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className={`text-xl font-bold tracking-tight ${kpi.valueClass}`}>{kpi.value}</span>
                <span className="text-xs font-medium text-slate-500">{kpi.sub}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 tabular-nums">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onFilterChange(tab.key)}
                className={cn(
                  'whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                {tab.label} ({countForTab(tab.key)})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" strokeWidth={1.6} />
          <input
            type="text"
            placeholder="Buscar nombre, correo, cédula o teléfono..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-200/90 pl-9 pr-3 py-2 text-xs sm:text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F172A]"
          />
        </div>
      </div>
    </>
  );
}
