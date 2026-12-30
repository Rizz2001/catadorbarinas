'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface LiveDriverMapCanvasProps {
  storeLat: number;
  storeLng: number;
  destLat?: number | null;
  destLng?: number | null;
  driverLat?: number | null;
  driverLng?: number | null;
  driverName?: string;
  focusTrigger?: number;
}

function buildPinIcon(color: string, label: string, pulse = false) {
  const pulseRing = pulse
    ? `<span style="position:absolute;inset:-6px;border-radius:9999px;background:${color};opacity:0.28;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></span>`
    : '';
  return L.divIcon({
    className: '',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
        ${pulseRing}
        <div style="position:relative;width:28px;height:28px;border-radius:9999px;background:${color};border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:900;font-size:11px;font-family:system-ui,sans-serif;">
          ${label}
        </div>
      </div>
    `,
  });
}

export default function LiveDriverMapCanvas({
  storeLat,
  storeLng,
  destLat,
  destLng,
  driverLat,
  driverLng,
  driverName = 'Piloto',
  focusTrigger = 0,
}: LiveDriverMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const storeMarkerRef = useRef<L.Marker | null>(null);
  const hasFittedBoundsRef = useRef(false);
  const hasFittedDriverRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      typeof driverLat === 'number' && typeof driverLng === 'number'
        ? [driverLat, driverLng]
        : typeof destLat === 'number' && typeof destLng === 'number'
        ? [destLat, destLng]
        : [storeLat, storeLng];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      driverMarkerRef.current = null;
      destMarkerRef.current = null;
      storeMarkerRef.current = null;
      hasFittedBoundsRef.current = false;
      hasFittedDriverRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const points: [number, number][] = [];

    // Marcador Tienda
    points.push([storeLat, storeLng]);
    if (!storeMarkerRef.current) {
      storeMarkerRef.current = L.marker([storeLat, storeLng], {
        icon: buildPinIcon('#0F172A', 'EC'),
      })
        .bindTooltip('Bodegón EL CATADOR.', { direction: 'top' })
        .addTo(map);
    } else {
      storeMarkerRef.current.setLatLng([storeLat, storeLng]);
    }

    // Marcador Destino Cliente
    if (typeof destLat === 'number' && typeof destLng === 'number') {
      points.push([destLat, destLng]);
      if (!destMarkerRef.current) {
        destMarkerRef.current = L.marker([destLat, destLng], {
          icon: buildPinIcon('#E07A1F', 'Tú'),
        })
          .bindTooltip('Punto de Entrega', { direction: 'top' })
          .addTo(map);
      } else {
        destMarkerRef.current.setLatLng([destLat, destLng]);
      }
    }

    // Marcador Piloto en vivo
    if (typeof driverLat === 'number' && typeof driverLng === 'number') {
      points.push([driverLat, driverLng]);
      if (!driverMarkerRef.current) {
        driverMarkerRef.current = L.marker([driverLat, driverLng], {
          icon: buildPinIcon('#0016C2', '🛵', true),
          zIndexOffset: 500,
        })
          .bindTooltip(`Piloto: ${driverName}`, { direction: 'top' })
          .addTo(map);
      } else {
        driverMarkerRef.current.setLatLng([driverLat, driverLng]);
      }
    }

    const hasDriverCoords = typeof driverLat === 'number' && typeof driverLng === 'number';

    if ((!hasFittedBoundsRef.current || (hasDriverCoords && !hasFittedDriverRef.current)) && points.length > 0) {
      if (points.length === 1) {
        map.setView(points[0], 15);
      } else {
        map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 16 });
      }
      hasFittedBoundsRef.current = true;
      if (hasDriverCoords) hasFittedDriverRef.current = true;
    }
  }, [storeLat, storeLng, destLat, destLng, driverLat, driverLng, driverName]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusTrigger === 0) return;
    if (typeof driverLat === 'number' && typeof driverLng === 'number') {
      map.flyTo([driverLat, driverLng], 16, { duration: 0.6 });
    }
  }, [focusTrigger, driverLat, driverLng]);

  return (
    <div
      ref={containerRef}
      className="h-[240px] sm:h-[280px] w-full rounded-xl overflow-hidden border border-slate-200 z-0"
    />
  );
}
