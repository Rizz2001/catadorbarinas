'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useToast } from '@astryxdesign/core/Toast';
import { Database } from '@/types/supabase';
import { EditUserModal, DeleteUserModal } from '@/components/admin';
import {
  AdminUsersHeaderKpis,
  type UserDirectoryFilter,
} from '@/components/admin/usuarios/AdminUsersHeaderKpis';
import { AdminUsersTable } from '@/components/admin/usuarios/AdminUsersTable';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

export default function AdminUsuariosPage() {
  const showToast = useToast();
  const [users, setUsers] = useState<PerfilRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<UserDirectoryFilter>('todos');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<PerfilRow | null>(null);
  const [deletingUser, setDeletingUser] = useState<PerfilRow | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.users)) {
          setUsers(json.users);
        }
      }
    } catch (err) {
      console.error('Error cargando usuarios:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleRoleChange = async (targetUserId: string, newRole: string) => {
    setUpdatingId(targetUserId);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId, newRole }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === targetUserId ? { ...u, rol: newRole as PerfilRow['rol'] } : u))
        );
        showToast({ body: `Rol actualizado a "${newRole}".` });
      }
    } catch (err) {
      console.error('Error actualizando rol:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleSuspend = async (user: PerfilRow) => {
    const nextState = !user.suspendido;
    setUpdatingId(user.id);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: user.id,
          suspendido: nextState,
          motivo_suspension: nextState ? 'Suspendido desde panel de administración' : null,
        }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, suspendido: nextState } : u))
        );
        showToast({
          body: nextState
            ? `Usuario "${user.nombre}" suspendido.`
            : `Usuario "${user.nombre}" reactivado.`,
        });
      } else {
        const data = await res.json();
        showToast({
          body: data.error || 'No se pudo cambiar el estado de suspensión',
          type: 'error',
        });
      }
    } catch (err) {
      console.error('Error suspendiendo usuario:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async (userId: string) => {
    const res = await fetch(`/api/admin/users?userId=${userId}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Error al eliminar usuario');
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const roleStats = useMemo(() => {
    return {
      total: users.length,
      clientes: users.filter((u) => u.rol === 'cliente').length,
      admins: users.filter((u) => u.rol === 'admin').length,
      repartidores: users.filter((u) => u.rol === 'repartidor').length,
      suspendidos: users.filter((u) => u.suspendido).length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesFilter =
        activeFilter === 'todos'
          ? true
          : activeFilter === 'suspendido'
          ? Boolean(u.suspendido)
          : u.rol === activeFilter;

      const matchesSearch =
        !q ||
        u.nombre.toLowerCase().includes(q) ||
        Boolean(u.cedula && u.cedula.toLowerCase().includes(q)) ||
        Boolean(u.telefono && u.telefono.includes(searchTerm.trim()));

      return matchesFilter && matchesSearch;
    });
  }, [users, activeFilter, searchTerm]);

  return (
    <main className="p-4 sm:p-6 space-y-4 max-w-[1680px] mx-auto min-w-0">
      <AdminUsersHeaderKpis
        stats={roleStats}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        loading={loading}
        onRefresh={fetchUsers}
      />

      <AdminUsersTable
        users={filteredUsers}
        loading={loading}
        updatingId={updatingId}
        onRoleChange={handleRoleChange}
        onEdit={setEditingUser}
        onToggleSuspend={handleToggleSuspend}
        onDelete={setDeletingUser}
      />

      <EditUserModal
        user={editingUser}
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        onSaveSuccess={(updated) =>
          setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
        }
      />

      <DeleteUserModal
        user={deletingUser}
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </main>
  );
}
