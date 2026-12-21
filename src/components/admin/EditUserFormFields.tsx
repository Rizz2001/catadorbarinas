'use client';

import { AlertCircle, ExternalLink, MailCheck, ShieldCheck } from 'lucide-react';
import { Switch } from '@/components/admin/ui';
import { Database } from '@/types/supabase';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

interface EditUserFormFieldsProps {
  user: PerfilRow;
  nombre: string;
  onNombreChange: (v: string) => void;
  cedula: string;
  onCedulaChange: (v: string) => void;
  telefono: string;
  onTelefonoChange: (v: string) => void;
  direccion: string;
  onDireccionChange: (v: string) => void;
  rol: PerfilRow['rol'];
  onRolChange: (v: PerfilRow['rol']) => void;
  correoConfirmado: boolean;
  onCorreoConfirmadoChange: (v: boolean) => void;
  suspendido: boolean;
  onSuspendidoChange: (v: boolean) => void;
  motivoSuspension: string;
  onMotivoSuspensionChange: (v: string) => void;
}

export function EditUserFormFields({
  user,
  nombre,
  onNombreChange,
  cedula,
  onCedulaChange,
  telefono,
  onTelefonoChange,
  direccion,
  onDireccionChange,
  rol,
  onRolChange,
  correoConfirmado,
  onCorreoConfirmadoChange,
  suspendido,
  onSuspendidoChange,
  motivoSuspension,
  onMotivoSuspensionChange,
}: EditUserFormFieldsProps) {
  return (
    <>
      <div>
        <label className="block font-bold text-slate-700 mb-1">Nombre Completo *</label>
        <input
          type="text"
          required
          value={nombre}
          onChange={(e) => onNombreChange(e.target.value)}
          className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 py-2 text-base md:text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-catador-blue/20"
          placeholder="Ej. Juan Pérez"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Cédula / RIF</label>
          <input
            type="text"
            value={cedula}
            onChange={(e) => onCedulaChange(e.target.value)}
            className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 py-2 text-base md:text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-catador-blue/20"
            placeholder="V-12345678"
          />
        </div>
        <div>
          <label className="block font-bold text-slate-700 mb-1">Teléfono</label>
          <input
            type="text"
            value={telefono}
            onChange={(e) => onTelefonoChange(e.target.value)}
            className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 py-2 text-base md:text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-catador-blue/20"
            placeholder="0414-1234567"
          />
        </div>
      </div>

      <div>
        <label className="block font-bold text-slate-700 mb-1">Dirección de Entrega / Domicilio</label>
        <textarea
          rows={2}
          value={direccion}
          onChange={(e) => onDireccionChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base md:text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-catador-blue/20 resize-none"
          placeholder="Av. Principal, Edificio / Casa..."
        />
      </div>

      {user.latitud && user.longitud && (
        <div className="flex items-center justify-between p-2.5 rounded-xl border border-blue-200 bg-blue-50/60 text-xs">
          <div className="flex items-center gap-2 font-mono text-slate-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 animate-pulse" />
            <span>GPS: {user.latitud}, {user.longitud}</span>
          </div>
          <a
            href={`https://maps.google.com/?q=${user.latitud},${user.longitud}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-extrabold text-catador-blue hover:underline text-[11px]"
          >
            <ExternalLink className="h-3 w-3" strokeWidth={1.5} /> Ver en Google Maps
          </a>
        </div>
      )}

      <div>
        <label className="font-bold text-slate-700 mb-1 flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-catador-blue" strokeWidth={1.5} />
          <span>Rol y Permisos en el Sistema</span>
        </label>
        <select
          value={rol}
          onChange={(e) => onRolChange(e.target.value as PerfilRow['rol'])}
          className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-base md:text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-catador-blue/20 cursor-pointer"
        >
          <option value="cliente">Cliente (Comprador de la Tienda)</option>
          <option value="repartidor">Repartidor (Acceso a Despachos / Entregas)</option>
          <option value="admin">Administrador (Acceso Completo CMS y Operaciones)</option>
        </select>
      </div>

      <div className={`p-3.5 rounded-xl border transition-colors ${correoConfirmado ? 'border-emerald-200 bg-emerald-50/60' : 'border-amber-200 bg-amber-50/60'}`}>
        <Switch
          label="Verificación de Correo"
          description={correoConfirmado ? 'Correo confirmado (habilitado para realizar compras)' : 'Sin confirmar (bloqueado para hacer pedidos)'}
          labelIcon={correoConfirmado ? <MailCheck className="h-4 w-4 text-emerald-600" strokeWidth={1.5} /> : <AlertCircle className="h-4 w-4 text-amber-600" strokeWidth={1.5} />}
          labelPosition="start"
          labelSpacing="spread"
          value={correoConfirmado}
          onChange={onCorreoConfirmadoChange}
        />
      </div>

      <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/70 space-y-2.5">
        <Switch
          label="Suspender Cuenta"
          description="Impide al usuario iniciar sesión operativa o hacer pedidos"
          labelPosition="start"
          labelSpacing="spread"
          value={suspendido}
          onChange={onSuspendidoChange}
        />

        {suspendido && (
          <div>
            <label className="block text-[11px] font-bold text-amber-900 mb-1">Motivo de la Suspensión (Opcional):</label>
            <input
              type="text"
              value={motivoSuspension}
              onChange={(e) => onMotivoSuspensionChange(e.target.value)}
              placeholder="Ej: Pagos no verificados, comportamiento inadecuado..."
              className="w-full rounded-lg border border-amber-300 bg-white p-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-catador-amber/20"
            />
          </div>
        )}
      </div>
    </>
  );
}
