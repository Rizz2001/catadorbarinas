'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useIsHydrated } from '@/hooks/useIsHydrated';

export interface DriverCoordsSnapshot {
  lat: number;
  lng: number;
  accuracy: number | null;
  updatedAt: string;
}

interface UseDriverLocationTrackerOptions {
  activeOrderId: string | null;
  shouldTrack: boolean;
}

const MIN_POST_INTERVAL_MS = 4500;

/**
 * Rastrea la ubicación GPS del piloto en primer plano mediante watchPosition
 * y mantiene la pantalla encendida usando la Screen Wake Lock API mientras está en ruta.
 */
export function useDriverLocationTracker({
  activeOrderId,
  shouldTrack,
}: UseDriverLocationTrackerOptions) {
  const hydrated = useIsHydrated();
  const [trackingPaused, setTrackingPaused] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [lastCoords, setLastCoords] = useState<DriverCoordsSnapshot | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const lastSentAtRef = useRef<number>(0);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const wakeLockSupported =
    hydrated &&
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof navigator.wakeLock?.request === 'function';

  const geoSupported =
    hydrated && typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const isTracking = shouldTrack && !trackingPaused && geoSupported;

  const postLocation = useCallback(
    async (coords: GeolocationCoordinates, force = false) => {
      const now = Date.now();
      if (!force && now - lastSentAtRef.current < MIN_POST_INTERVAL_MS) {
        return;
      }
      lastSentAtRef.current = now;

      const lat = Number(coords.latitude.toFixed(6));
      const lng = Number(coords.longitude.toFixed(6));

      setLastCoords({
        lat,
        lng,
        accuracy: Number.isFinite(coords.accuracy) ? Math.round(coords.accuracy) : null,
        updatedAt: new Date(now).toISOString(),
      });
      setGpsError(null);

      try {
        await fetch('/api/repartidor/ubicacion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pedidoId: activeOrderId,
            latitud: lat,
            longitud: lng,
            precisionMetros: Number.isFinite(coords.accuracy) ? coords.accuracy : null,
            velocidad:
              typeof coords.speed === 'number' && Number.isFinite(coords.speed)
                ? coords.speed
                : null,
            heading:
              typeof coords.heading === 'number' && Number.isFinite(coords.heading)
                ? coords.heading
                : null,
          }),
        });
      } catch {
        // Reintentará automáticamente en el próximo pulso GPS
      }
    },
    [activeOrderId]
  );

  // Wake Lock API para evitar que la pantalla del piloto se apague durante la ruta
  useEffect(() => {
    if (!wakeLockSupported || !shouldTrack || trackingPaused) {
      if (wakeLockRef.current && !wakeLockRef.current.released) {
        void wakeLockRef.current.release().catch(() => {});
      }
      wakeLockRef.current = null;
      return;
    }

    let cancelled = false;

    const acquireWakeLock = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (cancelled) {
          void sentinel.release().catch(() => {});
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          if (!cancelled) setWakeLockActive(false);
        });
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    void acquireWakeLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLockRef.current && !wakeLockRef.current.released) {
        void wakeLockRef.current.release().catch(() => {});
      }
      wakeLockRef.current = null;
    };
  }, [wakeLockSupported, shouldTrack, trackingPaused]);

  // WatchPosition continuo mientras el pedido esté en camino
  useEffect(() => {
    if (!isTracking) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        void postLocation(position.coords, false);
      },
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Permiso GPS denegado. Habilita la ubicación en tu navegador para que el cliente y tienda puedan verte.'
            : err.code === err.TIMEOUT
            ? 'Buscando señal satelital GPS...'
            : 'Error leyendo señal GPS del dispositivo.';
        setGpsError(msg);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 15000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isTracking, postLocation]);

  const forcePing = useCallback(() => {
    if (!geoSupported) {
      setGpsError('Este dispositivo o navegador no soporta geolocalización GPS.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void postLocation(position.coords, true);
      },
      () => {
        setGpsError('No se pudo obtener una lectura GPS inmediata.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [geoSupported, postLocation]);

  return {
    isTracking,
    trackingPaused,
    toggleTrackingPause: () => {
      setTrackingPaused((prev) => {
        const next = !prev;
        if (next) setWakeLockActive(false);
        return next;
      });
    },
    wakeLockActive: wakeLockActive && isTracking,
    wakeLockSupported,
    lastCoords,
    gpsError:
      hydrated && shouldTrack && !geoSupported
        ? 'Este dispositivo o navegador no soporta geolocalización GPS.'
        : gpsError,
    forcePing,
  };
}
