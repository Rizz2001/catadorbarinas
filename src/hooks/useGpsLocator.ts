'use client';

import { useState } from 'react';

/**
 * Encapsula la captura de coordenadas GPS precisas en tiempo real desde el navegador.
 */
export function useGpsLocator(onLocated: (lat: number, lng: number) => void) {
  const [locatingGps, setLocatingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const detectGps = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGpsError('Tu navegador no soporta geolocalización GPS.');
      setGpsStatus(null);
      return;
    }

    setLocatingGps(true);
    setGpsStatus(null);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onLocated(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6))
        );
        setGpsStatus('¡Ubicación GPS capturada con éxito!');
        setGpsError(null);
        setLocatingGps(false);
      },
      (err) => {
        const message =
          err.code === err.PERMISSION_DENIED
            ? 'Permiso de ubicación denegado. Activa el GPS para este sitio en el candado o ajustes del navegador e intenta de nuevo.'
            : err.code === err.TIMEOUT
            ? 'La señal GPS tardó demasiado en responder. Verifica que la ubicación del dispositivo esté encendida e intenta de nuevo.'
            : 'No pudimos obtener tu ubicación GPS exacta. Activa el GPS de tu dispositivo e intenta de nuevo.';
        setGpsError(message);
        setGpsStatus(null);
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const clearGpsMessages = () => {
    setGpsStatus(null);
    setGpsError(null);
  };

  return { locatingGps, gpsStatus, gpsError, detectGps, clearGpsMessages };
}
