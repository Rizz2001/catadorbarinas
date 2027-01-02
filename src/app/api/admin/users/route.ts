import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/api-auth';
import {
  buildEnrichedAdminUsers,
  findAllAuthUsersMap,
} from '@/services/user-identity.server';
import { isValidCedulaOrRif, isValidPhone, normalizeCedulaOrRif } from '@/lib/auth-errors';
import { Database } from '@/types/supabase';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  const supabaseAdmin = getSupabaseAdmin();
  const [{ data: users, error }, authMap, { data: pedidoUsers }] = await Promise.all([
    supabaseAdmin
      .from('perfiles')
      .select('*')
      .order('created_at', { ascending: false }),
    findAllAuthUsersMap(supabaseAdmin),
    supabaseAdmin.from('pedidos').select('usuario_id'),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const orderCounts = new Map<string, number>();
  for (const row of pedidoUsers || []) {
    if (row.usuario_id) {
      orderCounts.set(row.usuario_id, (orderCounts.get(row.usuario_id) || 0) + 1);
    }
  }

  const enrichedUsers = buildEnrichedAdminUsers(
    (users || []) as PerfilRow[],
    authMap,
    orderCounts
  );

  return NextResponse.json({ users: enrichedUsers });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  const body = await request.json();
  const {
    targetUserId,
    newRole,
    rol,
    nombre,
    cedula,
    telefono,
    direccion,
    suspendido,
    motivo_suspension,
    correo_confirmado,
    latitud,
    longitud,
  } = body;

  if (typeof targetUserId !== 'string' || !UUID_REGEX.test(targetUserId)) {
    return NextResponse.json({ error: 'targetUserId inválido o requerido' }, { status: 400 });
  }

  const actorId = auth.context.user.id;
  if (targetUserId === actorId && suspendido === true) {
    return NextResponse.json({ error: 'No puedes suspender tu propia cuenta de administrador' }, { status: 400 });
  }

  const roleToSet = rol || newRole;
  if (roleToSet && !['cliente', 'admin', 'repartidor'].includes(roleToSet)) {
    return NextResponse.json({ error: 'Rol inválido' }, { status: 400 });
  }
  if (targetUserId === actorId && roleToSet && roleToSet !== 'admin') {
    return NextResponse.json({ error: 'No puedes degradar tu propio rol de administrador' }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (roleToSet) updatePayload.rol = roleToSet;
  if (nombre !== undefined) updatePayload.nombre = typeof nombre === 'string' ? nombre.trim() || null : null;
  if (cedula !== undefined) {
    const cleanCedula = typeof cedula === 'string' && cedula.trim() ? normalizeCedulaOrRif(cedula) : null;
    if (cleanCedula && !isValidCedulaOrRif(cleanCedula)) {
      return NextResponse.json({ error: 'Cédula o RIF inválido' }, { status: 400 });
    }
    updatePayload.cedula = cleanCedula;
  }
  if (telefono !== undefined) {
    const cleanTel = typeof telefono === 'string' ? telefono.trim() || null : null;
    if (cleanTel && !isValidPhone(cleanTel)) {
      return NextResponse.json({ error: 'Teléfono inválido' }, { status: 400 });
    }
    updatePayload.telefono = cleanTel;
  }
  if (direccion !== undefined) updatePayload.direccion = typeof direccion === 'string' ? direccion.trim() || null : null;
  if (latitud !== undefined) {
    if (latitud !== null && (typeof latitud !== 'number' || !Number.isFinite(latitud) || latitud < -90 || latitud > 90)) {
      return NextResponse.json({ error: 'Latitud inválida' }, { status: 400 });
    }
    updatePayload.latitud = latitud;
  }
  if (longitud !== undefined) {
    if (longitud !== null && (typeof longitud !== 'number' || !Number.isFinite(longitud) || longitud < -180 || longitud > 180)) {
      return NextResponse.json({ error: 'Longitud inválida' }, { status: 400 });
    }
    updatePayload.longitud = longitud;
  }
  if (suspendido !== undefined) updatePayload.suspendido = Boolean(suspendido);
  if (motivo_suspension !== undefined) {
    updatePayload.motivo_suspension = typeof motivo_suspension === 'string' ? motivo_suspension.trim() || null : null;
  }
  if (typeof correo_confirmado === 'boolean') updatePayload.correo_confirmado = correo_confirmado;

  const supabaseAdmin = getSupabaseAdmin();
  const { error: updateError } = await supabaseAdmin
    .from('perfiles')
    .update(updatePayload)
    .eq('id', targetUserId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, updated: updatePayload });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const targetUserId = searchParams.get('userId');

  if (!targetUserId || !UUID_REGEX.test(targetUserId)) {
    return NextResponse.json({ error: 'userId inválido o requerido' }, { status: 400 });
  }

  if (targetUserId === auth.context.user.id) {
    return NextResponse.json({ error: 'No puedes eliminar tu propia cuenta de administrador' }, { status: 400 });
  }

  const supabaseAdmin = getSupabaseAdmin();

  try {
    // 1. Eliminar perfil de la tabla perfiles
    const { error: perfilError } = await supabaseAdmin
      .from('perfiles')
      .delete()
      .eq('id', targetUserId);

    if (perfilError) {
      console.error('Error eliminando perfil:', perfilError);
    }

    // 2. Eliminar cuenta de auth.users usando Supabase Admin Auth
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(targetUserId);

    if (authError) {
      console.warn('Aviso eliminando auth.user:', authError.message);
    }

    return NextResponse.json({ success: true, deletedId: targetUserId });
  } catch (err) {
    const error = err as Error;
    return NextResponse.json({ error: error.message || 'Error eliminando usuario' }, { status: 500 });
  }
}
