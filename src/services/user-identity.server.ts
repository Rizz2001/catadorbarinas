import { getSupabaseAdmin } from '@/lib/supabase/server';
import {
  getCanonicalCedulaKey,
  getCanonicalPhoneKey,
  maskEmailForHint,
} from '@/lib/auth-errors';
import { Database } from '@/types/supabase';

type AdminClient = ReturnType<typeof getSupabaseAdmin>;
type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

export interface AuthUserSummary {
  id: string;
  email: string | null;
  provider: string;
  emailConfirmedAt: string | null;
}

export interface DuplicateConflict {
  field: 'cedula' | 'telefono';
  ownerId: string;
  maskedEmail: string;
  message: string;
}

/**
 * Obtiene un mapa completo de usuarios en Supabase Auth (paginado hasta 10k).
 */
export async function findAllAuthUsersMap(
  adminClient: AdminClient
): Promise<Map<string, AuthUserSummary>> {
  const map = new Map<string, AuthUserSummary>();
  const perPage = 1000;

  for (let page = 1; page <= 10; page++) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) break;

    for (const u of data.users) {
      const appProviders = Array.isArray(u.app_metadata?.providers)
        ? (u.app_metadata.providers as string[])
        : [];
      const provider =
        (typeof u.app_metadata?.provider === 'string' && u.app_metadata.provider) ||
        appProviders[0] ||
        'email';

      map.set(u.id, {
        id: u.id,
        email: u.email ?? null,
        provider,
        emailConfirmedAt: u.email_confirmed_at ?? null,
      });
    }

    if (data.users.length < perPage) break;
  }

  return map;
}

/**
 * Busca un usuario en Supabase Auth por correo electrónico (paginado).
 */
export async function findAuthUserByEmail(adminClient: AdminClient, email: string) {
  const normalized = email.trim().toLowerCase();
  const perPage = 1000;

  for (let page = 1; page <= 10; page++) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) return null;
    const match = data.users.find((u) => u.email?.toLowerCase() === normalized);
    if (match) return match;
    if (data.users.length < perPage) return null;
  }

  return null;
}

/**
 * Detecta si ya existe otra cuenta con la misma Cédula/RIF o el mismo Teléfono normalizado.
 */
export async function findDuplicateIdentityOwner(params: {
  adminClient: AdminClient;
  excludeUserId?: string;
  cedula?: string;
  telefono?: string;
}): Promise<DuplicateConflict | null> {
  const { adminClient, excludeUserId, cedula, telefono } = params;
  const cedulaKey = cedula ? getCanonicalCedulaKey(cedula) : '';
  const phoneKey = telefono ? getCanonicalPhoneKey(telefono) : '';

  if (!cedulaKey && !phoneKey) return null;

  const { data: rows, error } = await adminClient
    .from('perfiles')
    .select('id, cedula, telefono, correo_confirmado, created_at')
    .order('created_at', { ascending: true });

  if (error || !rows?.length) return null;

  for (const row of rows) {
    if (excludeUserId && row.id === excludeUserId) continue;

    const rowCedulaKey = row.cedula ? getCanonicalCedulaKey(row.cedula) : '';
    const rowPhoneKey = row.telefono ? getCanonicalPhoneKey(row.telefono) : '';

    const cedulaMatches = Boolean(cedulaKey && rowCedulaKey && rowCedulaKey === cedulaKey);
    const phoneMatches = Boolean(phoneKey && rowPhoneKey && rowPhoneKey === phoneKey);

    if (!cedulaMatches && !phoneMatches) continue;

    const { data: authData } = await adminClient.auth.admin.getUserById(row.id);
    const ownerEmail = authData?.user?.email ?? null;
    const maskedEmail = maskEmailForHint(ownerEmail);
    const field: 'cedula' | 'telefono' = cedulaMatches ? 'cedula' : 'telefono';
    const hintSuffix = maskedEmail ? ` (${maskedEmail})` : '';

    return {
      field,
      ownerId: row.id,
      maskedEmail,
      message:
        field === 'cedula'
          ? `Ya existe una cuenta registrada con esta Cédula o RIF${hintSuffix}. Inicia sesión con tu cuenta existente o ingresa con Google para evitar duplicados.`
          : `Ya existe una cuenta registrada con este número de teléfono${hintSuffix}. Inicia sesión con tu cuenta existente para continuar.`,
    };
  }

  return null;
}

export interface EnrichedAdminUser extends PerfilRow {
  email: string | null;
  auth_provider: string;
  email_confirmed_at: string | null;
  total_pedidos: number;
  is_duplicate_identity: boolean;
  duplicate_reason: string | null;
}

/**
 * Enriquece los perfiles del CMS con su correo Auth, proveedor, cantidad de pedidos y alertas de duplicados.
 */
export function buildEnrichedAdminUsers(
  profiles: PerfilRow[],
  authMap: Map<string, AuthUserSummary>,
  orderCounts: Map<string, number>
): EnrichedAdminUser[] {
  const cedulaFreq = new Map<string, number>();
  const phoneFreq = new Map<string, number>();

  for (const p of profiles) {
    const ck = p.cedula ? getCanonicalCedulaKey(p.cedula) : '';
    const pk = p.telefono ? getCanonicalPhoneKey(p.telefono) : '';
    if (ck) cedulaFreq.set(ck, (cedulaFreq.get(ck) || 0) + 1);
    if (pk) phoneFreq.set(pk, (phoneFreq.get(pk) || 0) + 1);
  }

  return profiles.map((p) => {
    const authInfo = authMap.get(p.id);
    const ck = p.cedula ? getCanonicalCedulaKey(p.cedula) : '';
    const pk = p.telefono ? getCanonicalPhoneKey(p.telefono) : '';
    const dupCedula = Boolean(ck && (cedulaFreq.get(ck) || 0) > 1);
    const dupPhone = Boolean(pk && (phoneFreq.get(pk) || 0) > 1);

    const reasons: string[] = [];
    if (dupCedula) reasons.push(`Cédula repetida (${p.cedula})`);
    if (dupPhone) reasons.push(`Teléfono repetido (${p.telefono})`);

    return {
      ...p,
      email: authInfo?.email ?? null,
      auth_provider: authInfo?.provider ?? 'email',
      email_confirmed_at: authInfo?.emailConfirmedAt ?? null,
      total_pedidos: orderCounts.get(p.id) || 0,
      is_duplicate_identity: reasons.length > 0,
      duplicate_reason: reasons.length > 0 ? reasons.join(' · ') : null,
    };
  });
}
