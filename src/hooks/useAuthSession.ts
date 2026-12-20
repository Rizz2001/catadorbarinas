'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * Hook ligero que mantiene el estado de autenticación actual en cliente
 * para decidir si mostrar el Auth Bottom Sheet antes de pasar a /checkout.
 */
export function useAuthSession() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (active) setIsAuthenticated(Boolean(user));
      } catch {
        if (active) setIsAuthenticated(false);
      }
    }

    void checkAuth();

    let unsubscribe: (() => void) | undefined;
    try {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(
        (_event: string, session: { user?: { id: string } } | null) => {
          if (active) setIsAuthenticated(Boolean(session?.user));
        }
      );
      unsubscribe = () => subscription.unsubscribe();
    } catch {
      // Silenciar si Supabase no está disponible
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return { isAuthenticated };
}
