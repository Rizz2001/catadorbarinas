'use server';

import { createClientForServer, getSupabaseAdmin } from '@/lib/supabase/server';
import {
  isValidCedulaOrRif,
  isValidPhone,
  normalizeCedulaOrRif,
} from '@/lib/auth-errors';
import { findDuplicateIdentityOwner } from '@/services/user-identity.server';
import { Database } from '@/types/supabase';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

export interface SaveProfileInput {
  nombre: string;
  cedula: string;
  telefono: string;
  direccion: string;
  latitud: number | null;
  longitud: number | null;
}

export interface SaveProfileResult {
  success: boolean;
  error?: string;
  perfil?: PerfilRow;
}

/**
 * Actualiza el perfil del usuario autenticado en el servidor, normalizando Cédula/RIF
 * y bloqueando colisiones de Cédula o Teléfono con otras cuentas (ej. registros previos + Google OAuth).
 */
export async function saveAccountProfileAction(
  input: SaveProfileInput
): Promise<SaveProfileResult> {
  try {
    const supabaseServer = await createClientForServer();
    const {
      data: { user },
    } = await supabaseServer.auth.getUser();

    if (!user) {
      return { success: false, error: 'Tu sesión expiró. Inicia sesión nuevamente.' };
    }

    const nombre = input.nombre.trim();
    const cedula = input.cedula.trim() ? normalizeCedulaOrRif(input.cedula) : '';
    const telefono = input.telefono.trim();
    const direccion = input.direccion.trim();

    if (nombre.length < 3) {
      return { success: false, error: 'Ingresa tu nombre y apellido válidos.' };
    }

    if (cedula && !isValidCedulaOrRif(cedula)) {
      return {
        success: false,
        error: 'Ingresa un número de Cédula o RIF válido (ejemplo: V-18456789).',
      };
    }

    if (telefono && !isValidPhone(telefono)) {
      return {
        success: false,
        error: 'Ingresa un número de teléfono móvil válido (ejemplo: 0414-1234567).',
      };
    }

    const adminClient = getSupabaseAdmin();

    if (cedula || telefono) {
      const conflict = await findDuplicateIdentityOwner({
        adminClient,
        excludeUserId: user.id,
        cedula: cedula || undefined,
        telefono: telefono || undefined,
      });

      if (conflict) {
        return { success: false, error: conflict.message };
      }
    }

    const nowIso = new Date().toISOString();
    const payload = {
      nombre,
      cedula,
      telefono,
      direccion,
      latitud: input.latitud ?? null,
      longitud: input.longitud ?? null,
      updated_at: nowIso,
    };

    const { data: existing } = await adminClient
      .from('perfiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    const { data: savedRow, error: saveError } = existing
      ? await adminClient
          .from('perfiles')
          .update(payload)
          .eq('id', user.id)
          .select('*')
          .single()
      : await adminClient
          .from('perfiles')
          .upsert({
            id: user.id,
            ...payload,
            rol: 'cliente',
            correo_confirmado: Boolean(user.email_confirmed_at),
          })
          .select('*')
          .single();

    if (saveError || !savedRow) {
      return {
        success: false,
        error: saveError?.message || 'No se pudieron guardar los datos del perfil.',
      };
    }

    return {
      success: true,
      perfil: savedRow as PerfilRow,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Error al guardar los datos del perfil.',
    };
  }
}
