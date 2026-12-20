'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { signInWithGoogle } from '@/services/auth.service';
import { translateAuthError } from '@/lib/auth-errors';
import { cn } from '@/lib/utils';

interface GoogleSignInButtonProps {
  redirectTo?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  onError?: (message: string) => void;
}

/**
 * Botón reutilizable para autenticación OAuth con Google vía Supabase.
 */
export function GoogleSignInButton({
  redirectTo,
  label = 'Continuar con Google',
  disabled = false,
  className,
  onError,
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogle(redirectTo);
    } catch (err) {
      const message = translateAuthError(
        err,
        'No se pudo iniciar sesión con Google. Intenta nuevamente.'
      );
      onError?.(message);
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={disabled || loading}
      className={cn(
        'w-full flex items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 min-h-[46px] py-2.5 px-5 text-sm font-extrabold text-slate-800 transition-colors cursor-pointer',
        className
      )}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-slate-600" strokeWidth={1.75} />
          <span>Conectando con Google...</span>
        </>
      ) : (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.74-2.49 1.18-4.23 1.18-3.25 0-6.01-2.19-7-5.14H1.01v3.14C3.05 21.23 7.21 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5 14.03a7.18 7.18 0 0 1 0-4.06V6.83H1.01a11.98 11.98 0 0 0 0 10.34L5 14.03Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.83c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.77 1.01 6.83L5 9.97c.99-2.95 3.75-5.14 7-5.14Z"
            />
          </svg>
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
