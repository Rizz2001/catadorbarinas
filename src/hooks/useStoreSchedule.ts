'use client';

import { useEffect, useState } from 'react';
import { getStoreScheduleStatus, type StoreScheduleStatus } from '@/lib/schedule';

/**
 * Mantiene actualizado en vivo el estado de apertura de la tienda
 * según la hora oficial de Venezuela (8:00 AM - 8:40 PM).
 */
export function useStoreSchedule(refreshIntervalMs = 30000): StoreScheduleStatus {
  const [status, setStatus] = useState<StoreScheduleStatus>(() => getStoreScheduleStatus());

  useEffect(() => {
    const sync = () => setStatus(getStoreScheduleStatus());
    const interval = setInterval(sync, refreshIntervalMs);
    return () => clearInterval(interval);
  }, [refreshIntervalMs]);

  return status;
}
