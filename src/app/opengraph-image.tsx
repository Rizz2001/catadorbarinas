import { ImageResponse } from 'next/og';

export const alt = 'Gran Catador (EL CATADOR.) — Licorería y Bodegón en Barinas · grancatador.com';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #00103D 0%, #001754 55%, #0F172A 100%)',
          color: '#FFFFFF',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(235, 156, 83, 0.14)',
              border: '1px solid rgba(235, 156, 83, 0.5)',
              borderRadius: '999px',
              padding: '10px 22px',
              color: '#EB9C53',
              fontSize: '20px',
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            BARINAS, VENEZUELA · C.C. CIUDAD CATADOR
          </div>
          <div
            style={{
              display: 'flex',
              background: '#FEF3C7',
              color: '#8B3E03',
              borderRadius: '999px',
              padding: '10px 22px',
              fontSize: '20px',
              fontWeight: 800,
            }}
          >
            TASA OFICIAL BCV · $ USD &amp; BS.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: '74px',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              display: 'flex',
            }}
          >
            EL CATADOR.
          </div>
          <div
            style={{
              fontSize: '36px',
              fontWeight: 700,
              color: '#EB9C53',
              lineHeight: 1.2,
              display: 'flex',
            }}
          >
            Bodegón, Licores Importados y Snacks con Delivery GPS
          </div>
          <div
            style={{
              fontSize: '24px',
              color: '#CBD5E1',
              lineHeight: 1.35,
              maxWidth: '960px',
              display: 'flex',
            }}
          >
            Alto Barinas, Centro, La Cinqueña, Ciudad Tavacare y toda la ciudad · Unidad o Caja Cerrada
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#E2E8F0',
            fontWeight: 600,
          }}
        >
          <span>www.grancatador.com · Pago Móvil · Zelle · Efectivo USD</span>
          <span style={{ color: '#EB9C53', fontWeight: 800 }}>Lun–Dom 8:00 AM - 8:40 PM</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
