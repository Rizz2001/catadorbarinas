import { NextRequest, NextResponse } from 'next/server';
import { createClientForServer } from '@/lib/supabase/server';

function resolveOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host');
  if (process.env.NODE_ENV !== 'development' && forwardedHost) {
    return `https://${forwardedHost}`;
  }
  return request.nextUrl.origin;
}

function getSafeNextPath(rawNext: string | null): string | null {
  if (!rawNext) return null;
  if (!rawNext.startsWith('/') || rawNext.startsWith('//')) return null;
  return rawNext;
}

/**
 * Callback OAuth (Google / Supabase PKCE).
 * Intercambia el código temporal por cookies de sesión SSR y redirige al destino correspondiente.
 */
export async function GET(request: NextRequest) {
  const origin = resolveOrigin(request);
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const oauthError = searchParams.get('error');
  const safeNext = getSafeNextPath(searchParams.get('next'));

  const buildLoginErrorUrl = () => {
    const loginUrl = new URL('/login', origin);
    loginUrl.searchParams.set('error', 'google_auth_failed');
    if (safeNext) {
      loginUrl.searchParams.set('redirect', safeNext);
    }
    return loginUrl;
  };

  if (oauthError || !code) {
    return NextResponse.redirect(buildLoginErrorUrl());
  }

  try {
    const supabase = await createClientForServer();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      return NextResponse.redirect(buildLoginErrorUrl());
    }

    if (safeNext) {
      return NextResponse.redirect(new URL(safeNext, origin));
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: perfil } = (await supabase
        .from('perfiles')
        .select('rol')
        .eq('id', user.id)
        .maybeSingle()) as { data: { rol?: string } | null };

      if (perfil?.rol === 'admin') {
        return NextResponse.redirect(new URL('/admin/pedidos', origin));
      }
    }

    return NextResponse.redirect(new URL('/cuenta', origin));
  } catch {
    return NextResponse.redirect(buildLoginErrorUrl());
  }
}
