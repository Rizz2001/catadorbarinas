'use client';

import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent, LayoutFooter } from '@astryxdesign/core/Layout';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { useToast } from '@astryxdesign/core/Toast';
import { Database } from '@/types/supabase';
import { EditUserFormFields } from './EditUserFormFields';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

interface EditUserModalProps {
  user: PerfilRow | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveSuccess: (updated: PerfilRow) => void;
}

interface UserFormProps {
  user: PerfilRow;
  onClose: () => void;
  onSaveSuccess: (updated: PerfilRow) => void;
}

function UserEditForm({ user, onClose, onSaveSuccess }: UserFormProps) {
  const [nombre, setNombre] = useState(user.nombre || '');
  const [cedula, setCedula] = useState(user.cedula || '');
  const [telefono, setTelefono] = useState(user.telefono || '');
  const [direccion, setDireccion] = useState(user.direccion || '');
  const [rol, setRol] = useState<PerfilRow['rol']>(user.rol || 'cliente');
  const [correoConfirmado, setCorreoConfirmado] = useState<boolean>(Boolean(user.correo_confirmado));
  const [suspendido, setSuspendido] = useState<boolean>(Boolean(user.suspendido));
  const [motivoSuspension, setMotivoSuspension] = useState(user.motivo_suspension || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const showToast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setErrorMsg('El nombre es obligatorio.');
      return;
    }

    try {
      setSaving(true);
      setErrorMsg(null);
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: user.id,
          nombre,
          cedula,
          telefono,
          direccion,
          rol,
          correo_confirmado: correoConfirmado,
          suspendido,
          motivo_suspension: suspendido ? motivoSuspension : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al actualizar usuario');

      onSaveSuccess({
        ...user,
        nombre: nombre.trim(),
        cedula: cedula.trim() || null,
        telefono: telefono.trim() || null,
        direccion: direccion.trim() || null,
        rol,
        correo_confirmado: correoConfirmado,
        suspendido,
        motivo_suspension: suspendido ? motivoSuspension.trim() || null : null,
      });
      showToast({ body: `Perfil de ${nombre.trim()} actualizado.` });
      onClose();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error inesperado al guardar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout
      height="fill"
      header={
        <DialogHeader
          title="Modificar Usuario y Permisos"
          subtitle="Edición administrativa de perfil, acceso y rol"
          onOpenChange={(open) => {
            if (!open && !saving) onClose();
          }}
          hasDivider
        />
      }
      content={
        <LayoutContent>
          <form id="edit-user-form" onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && <Banner status="error" title={errorMsg} />}
            <EditUserFormFields
              user={user}
              nombre={nombre}
              onNombreChange={setNombre}
              cedula={cedula}
              onCedulaChange={setCedula}
              telefono={telefono}
              onTelefonoChange={setTelefono}
              direccion={direccion}
              onDireccionChange={setDireccion}
              rol={rol}
              onRolChange={setRol}
              correoConfirmado={correoConfirmado}
              onCorreoConfirmadoChange={setCorreoConfirmado}
              suspendido={suspendido}
              onSuspendidoChange={setSuspendido}
              motivoSuspension={motivoSuspension}
              onMotivoSuspensionChange={setMotivoSuspension}
            />
          </form>
        </LayoutContent>
      }
      footer={
        <LayoutFooter hasDivider>
          <div className="flex items-center justify-end gap-2 w-full">
            <Button label="Cancelar" variant="secondary" isDisabled={saving} onClick={onClose} />
            <Button
              type="submit"
              form="edit-user-form"
              label="Guardar Cambios"
              variant="primary"
              icon={<Save className="h-4 w-4" strokeWidth={1.5} />}
              isLoading={saving}
            />
          </div>
        </LayoutFooter>
      }
    />
  );
}

export function EditUserModal({ user, isOpen, onClose, onSaveSuccess }: EditUserModalProps) {
  if (!user) return null;

  return (
    <Dialog isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }} width={540} purpose="form">
      <UserEditForm key={user.id} user={user} onClose={onClose} onSaveSuccess={onSaveSuccess} />
    </Dialog>
  );
}
