'use client';

import { useEffect, useState } from 'react';
import { getStoreScheduleStatus, type StoreScheduleStatus } from '@/lib/schedule';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';

/**
 * Mantiene actualizado en vivo el estado de apertura y habilitación de compras web
 * combinando el interruptor administrativo del CMS y el horario oficial (8:00 AM - 8:40 PM).
 */
export function useStoreSchedule(refreshIntervalMs = 30000): StoreScheduleStatus {
  const storeConfig = useStoreConfigStore((s) => s.config);
  const fetchConfig = useStoreConfigStore((s) => s.fetchConfig);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    void fetchConfig();
    const interval = setInterval(() => setNowTick(Date.now()), refreshIntervalMs);
    return () => clearInterval(interval);
  }, [fetchConfig, refreshIntervalMs]);

  return getStoreScheduleStatus(new Date(nowTick), storeConfig);
}
