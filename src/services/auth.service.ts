import { supabase } from '@/lib/supabase';
import { translateAuthError } from '@/lib/auth-errors';
import { Database } from '@/types/supabase';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(
      translateAuthError(
        error,
        'El correo electrónico o la contraseña son incorrectos. Verifica tus datos.'
      )
    );
  }

  // Obtener perfil para verificar rol y estado de confirmación
  if (data.user) {
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return { session: data.session, user: data.user, perfil: perfil as PerfilRow | null };
  }

  return { session: data.session, user: data.user, perfil: null };
}

export async function signInWithGoogle(redirectPath?: string) {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const safeNext =
    redirectPath && redirectPath.startsWith('/') && !redirectPath.startsWith('//')
      ? redirectPath
      : '';

  const redirectTo = safeNext
    ? `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
    : `${origin}/auth/callback`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    throw new Error(
      translateAuthError(error, 'No se pudo conectar con Google. Intenta nuevamente.')
    );
  }

  return data;
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(translateAuthError(error, 'Error al cerrar sesión.'));
  }
}

export async function sendPasswordResetEmail(email: string) {
  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/actualizar-clave`
      : 'http://localhost:3000/actualizar-clave';

  const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo,
  });

  if (error) {
    throw new Error(
      translateAuthError(
        error,
        'No pudimos enviar el enlace de recuperación. Verifica tu correo e intenta nuevamente.'
      )
    );
  }

  return data;
}

export async function updatePassword(newPassword: string) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw new Error(
      translateAuthError(
        error,
        'No se pudo actualizar la contraseña. Verifica tu sesión e intenta nuevamente.'
      )
    );
  }

  return data;
}
