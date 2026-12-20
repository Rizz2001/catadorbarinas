'use client';

import { AlertCircle, Ban, CheckCircle2, Edit3, Loader2, MailCheck, Phone, Trash2 } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Database } from '@/types/supabase';
import { cn } from '@/lib/utils';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

interface AdminUserMobileCardProps {
  user: PerfilRow;
  isUpdating: boolean;
  onRoleChange: (userId: string, role: string) => void;
  onEdit: (user: PerfilRow) => void;
  onToggleSuspend: (user: PerfilRow) => void;
  onDelete: (user: PerfilRow) => void;
}

/**
 * Tarjeta móvil táctil para gestión individual de usuario en el CMS.
 */
export function AdminUserMobileCard({
  user,
  isUpdating,
  onRoleChange,
  onEdit,
  onToggleSuspend,
  onDelete,
}: AdminUserMobileCardProps) {
  const cleanPhone = (user.telefono || '').replace(/\D/g, '');
  const waUrl = cleanPhone.length >= 10 ? `https://wa.me/58${cleanPhone.slice(-10)}` : null;

  return (
    <div className="p-4 space-y-3 bg-white">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              'h-10 w-10 shrink-0 rounded-xl border flex items-center justify-center font-black text-sm',
              user.suspendido
                ? 'bg-rose-100 text-rose-700 border-rose-300'
                : 'bg-slate-100 text-slate-800 border-slate-200'
            )}
          >
            {user.nombre.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 text-sm truncate">{user.nombre}</p>
            <p className="text-xs font-mono text-slate-500 mt-0.5">
              {user.cedula || 'Sin cédula'} • {user.telefono || 'Sin teléfono'}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5 flex-wrap justify-end">
          <Badge
            variant={user.correo_confirmado ? 'success' : 'warning'}
            icon={
              user.correo_confirmado ? (
                <MailCheck className="h-3 w-3" strokeWidth={1.5} />
              ) : (
                <AlertCircle className="h-3 w-3" strokeWidth={1.5} />
              )
            }
            label={user.correo_confirmado ? 'Verificado' : 'Sin confirmar'}
          />
          <Badge
            variant={user.suspendido ? 'error' : 'info'}
            label={user.suspendido ? 'Suspendido' : 'Activo'}
          />
        </div>
      </div>

      {user.motivo_suspension && user.suspendido && (
        <p className="text-xs text-rose-800 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
          <strong>Motivo:</strong> {user.motivo_suspension}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80">
        <span className="text-xs font-bold text-slate-700">Rol:</span>
        <div className="flex items-center gap-2">
          <select
            value={user.rol}
            disabled={isUpdating}
            onChange={(e) => onRoleChange(user.id, e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 min-h-[38px] text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
          >
            <option value="cliente">Cliente</option>
            <option value="admin">Administrador</option>
            <option value="repartidor">Repartidor</option>
          </select>
          {isUpdating && <Loader2 className="h-4 w-4 animate-spin text-catador-blue" strokeWidth={1.5} />}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-xs"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
            <span>WhatsApp</span>
          </a>
        )}
        <button
          type="button"
          onClick={() => onEdit(user)}
          className="flex-1 min-w-[90px] inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-slate-200 bg-white text-slate-800 font-bold text-xs cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
          <span>Editar</span>
        </button>
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => onToggleSuspend(user)}
          className={cn(
            'flex-1 min-w-[96px] inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border font-bold text-xs cursor-pointer',
            user.suspendido
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          )}
        >
          {user.suspendido ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <Ban className="h-3.5 w-3.5 shrink-0" />}
          <span>{user.suspendido ? 'Reactivar' : 'Suspender'}</span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(user)}
          aria-label="Eliminar usuario"
          className="inline-flex items-center justify-center min-h-[40px] px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold text-xs cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
