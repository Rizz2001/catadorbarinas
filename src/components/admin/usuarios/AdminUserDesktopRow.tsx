'use client';

import { AlertTriangle, AlertCircle, Ban, CheckCircle2, Edit3, Loader2, MailCheck, Phone, Trash2 } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { AdminUserView } from '@/types/admin-users';
import { cn } from '@/lib/utils';

interface AdminUserDesktopRowProps {
  user: AdminUserView;
  isUpdating: boolean;
  onRoleChange: (userId: string, newRole: string) => void;
  onEdit: (user: AdminUserView) => void;
  onToggleSuspend: (user: AdminUserView) => void;
  onDelete: (user: AdminUserView) => void;
}

export function AdminUserDesktopRow({
  user: u,
  isUpdating,
  onRoleChange,
  onEdit,
  onToggleSuspend,
  onDelete,
}: AdminUserDesktopRowProps) {
  const cleanPhone = (u.telefono || '').replace(/\D/g, '');
  const waUrl = cleanPhone.length >= 10 ? `https://wa.me/58${cleanPhone.slice(-10)}` : null;

  return (
    <tr className={cn('hover:bg-slate-50/70 transition-colors', u.suspendido && 'bg-rose-50/30')}>
      <td className="p-3.5">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'h-8 w-8 shrink-0 rounded-full border flex items-center justify-center font-bold text-xs',
              u.suspendido ? 'bg-rose-100 text-rose-700 border-rose-300' : 'bg-slate-100 text-slate-700 border-slate-200'
            )}
          >
            {u.nombre.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="font-bold text-slate-900 truncate max-w-[200px] text-[13px]">{u.nombre}</p>
              {u.auth_provider === 'google' && (
                <span className="rounded-full bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                  Google
                </span>
              )}
              {u.is_duplicate_identity && (
                <span
                  title={u.duplicate_reason || 'Cédula o teléfono repetido'}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-800"
                >
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  Duplicado
                </span>
              )}
            </div>
            {u.email && <p className="text-[11px] font-medium text-slate-500 truncate max-w-[240px]">{u.email}</p>}
            {u.direccion && <p className="text-[11px] text-slate-400 truncate max-w-[220px]">{u.direccion}</p>}
          </div>
        </div>
      </td>

      <td className="p-3.5 tabular-nums">
        <p className="font-mono font-semibold text-slate-800">{u.cedula || '—'}</p>
        <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
          <span>{u.telefono || 'Sin teléfono'}</span>
          {waUrl && (
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:text-emerald-700 inline-flex items-center" title="Contactar por WhatsApp">
              <Phone className="h-3 w-3" strokeWidth={1.75} />
            </a>
          )}
        </div>
      </td>

      <td className="p-3.5">
        <div className="flex flex-col gap-1 items-start">
          <Badge
            variant={u.suspendido ? 'error' : 'success'}
            icon={u.suspendido ? <Ban className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
            label={u.suspendido ? 'Suspendido' : 'Activo'}
          />
          <span className={cn('inline-flex items-center gap-1 text-[11px] font-semibold', u.correo_confirmado ? 'text-emerald-700' : 'text-amber-700')}>
            {u.correo_confirmado ? <MailCheck className="h-3 w-3" strokeWidth={1.6} /> : <AlertCircle className="h-3 w-3" strokeWidth={1.6} />}
            <span>{u.correo_confirmado ? 'Correo verificado' : 'Sin confirmar'}</span>
          </span>
          {typeof u.total_pedidos === 'number' && (
            <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
              {u.total_pedidos} {u.total_pedidos === 1 ? 'pedido' : 'pedidos'}
            </span>
          )}
        </div>
      </td>

      <td className="p-3.5">
        <div className="flex items-center gap-2">
          <select
            value={u.rol}
            disabled={isUpdating}
            onChange={(e) => onRoleChange(u.id, e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0F172A] cursor-pointer"
          >
            <option value="cliente">Cliente</option>
            <option value="admin">Administrador</option>
            <option value="repartidor">Repartidor</option>
          </select>
          {isUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin text-catador-blue" strokeWidth={1.5} />}
        </div>
      </td>

      <td className="p-3.5 text-right">
        <div className="inline-flex items-center gap-1.5">
          <button type="button" onClick={() => onEdit(u)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#0F172A] text-slate-700 hover:text-slate-900 font-semibold text-xs bg-white transition-colors cursor-pointer">
            <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Editar</span>
          </button>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onToggleSuspend(u)}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-semibold text-xs transition-colors cursor-pointer',
              u.suspendido ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
            )}
          >
            {u.suspendido ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
            <span>{u.suspendido ? 'Reactivar' : 'Suspender'}</span>
          </button>
          <button type="button" onClick={() => onDelete(u)} title="Eliminar usuario" aria-label="Eliminar usuario" className="inline-flex items-center justify-center p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer">
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </td>
    </tr>
  );
}
