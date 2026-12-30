'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { RepartidorUbicacionRow } from '@/types/supabase';

interface UseDriverLiveLocationOptions {
  repartidorId?: string | null;
  enabled: boolean;
  initialLocation?: RepartidorUbicacionRow | null;
}

export function useDriverLiveLocation({
  repartidorId,
  enabled,
  initialLocation = null,
}: UseDriverLiveLocationOptions): RepartidorUbicacionRow | null {
  const [liveState, setLiveState] = useState<{
    repartidorId: string;
    row: RepartidorUbicacionRow;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !repartidorId) return;
    let active = true;
    const targetDriverId = repartidorId;

    async function fetchLatest() {
      const { data } = await supabase
        .from('repartidor_ubicaciones')
        .select('*')
        .eq('repartidor_id', targetDriverId)
        .maybeSingle();

      if (active && data) {
        setLiveState({
          repartidorId: targetDriverId,
          row: data as RepartidorUbicacionRow,
        });
      }
    }

    async function connectRealtime() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!active) return;
      if (session?.access_token) {
        supabase.realtime.setAuth(session.access_token);
      }

      await fetchLatest();
      if (!active) return;

      channel = supabase
        .channel(`driver-location-${targetDriverId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'repartidor_ubicaciones',
            filter: `repartidor_id=eq.${targetDriverId}`,
          },
          (payload: { new?: Record<string, unknown> }) => {
            if (active && payload.new && typeof payload.new.latitud === 'number') {
              setLiveState({
                repartidorId: targetDriverId,
                row: payload.new as unknown as RepartidorUbicacionRow,
              });
            }
          }
        )
        .subscribe();
    }

    let channel: ReturnType<typeof supabase.channel> | null = null;
    void connectRealtime();

    const pollInterval = window.setInterval(() => {
      void fetchLatest();
    }, 15000);

    return () => {
      active = false;
      window.clearInterval(pollInterval);
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [repartidorId, enabled]);

  if (!enabled || !repartidorId) return null;
  if (liveState && liveState.repartidorId === repartidorId) {
    return liveState.row;
  }
  return initialLocation ?? null;
}
