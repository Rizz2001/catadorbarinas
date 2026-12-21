'use client';

import { Loader2, Users } from 'lucide-react';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Database } from '@/types/supabase';
import { AdminUserMobileCard } from './AdminUserMobileCard';
import { AdminUserDesktopRow } from './AdminUserDesktopRow';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

interface AdminUsersTableProps {
  users: PerfilRow[];
  loading: boolean;
  updatingId: string | null;
  onRoleChange: (userId: string, newRole: string) => void;
  onEdit: (user: PerfilRow) => void;
  onToggleSuspend: (user: PerfilRow) => void;
  onDelete: (user: PerfilRow) => void;
}

/**
 * Tabla responsiva del directorio de usuarios del CMS con acceso directo a WhatsApp,
 * edición de perfil, cambio de rol y suspensión.
 */
export function AdminUsersTable({
  users,
  loading,
  updatingId,
  onRoleChange,
  onEdit,
  onToggleSuspend,
  onDelete,
}: AdminUsersTableProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-catador-blue" strokeWidth={1.6} />
        <span>Cargando directorio de usuarios...</span>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10">
        <EmptyState
          icon={<Users className="h-9 w-9 text-slate-400" strokeWidth={1.5} />}
          title="No se encontraron usuarios"
          description="Prueba limpiando el filtro de rol o buscando por otro nombre, cédula o teléfono."
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-2xs overflow-hidden">
      <div className="divide-y divide-slate-200 md:hidden">
        {users.map((u) => (
          <AdminUserMobileCard
            key={u.id}
            user={u}
            isUpdating={updatingId === u.id}
            onRoleChange={onRoleChange}
            onEdit={onEdit}
            onToggleSuspend={onToggleSuspend}
            onDelete={onDelete}
          />
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px] tracking-wider">
            <tr>
              <th className="p-3.5">Usuario</th>
              <th className="p-3.5">Contacto & Cédula</th>
              <th className="p-3.5">Estado</th>
              <th className="p-3.5">Rol</th>
              <th className="p-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {users.map((u) => (
              <AdminUserDesktopRow
                key={u.id}
                user={u}
                isUpdating={updatingId === u.id}
                onRoleChange={onRoleChange}
                onEdit={onEdit}
                onToggleSuspend={onToggleSuspend}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
