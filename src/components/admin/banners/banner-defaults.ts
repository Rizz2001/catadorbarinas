import { Banner } from '@/types';

export type BannerSlot = 'hero' | 'promo_1' | 'promo_2' | 'promo_3';
export type PromoSlotKey = 'promo_1' | 'promo_2' | 'promo_3';

export const PROMO_SLOTS: PromoSlotKey[] = ['promo_1', 'promo_2', 'promo_3'];

export const DEFAULT_BANNER_SLOTS: Record<BannerSlot, Partial<Banner>> = {
  hero: {
    tipo: 'hero',
    titulo: 'CAVAS, LICORES & BODEGÓN ·',
    titulo_destacado: 'ENTREGA INMEDIATA EN BARINAS',
    subtitulo:
      'Compra por unidad o caja cerrada con inventario real en nuestra sede (C.C. Ciudad Catador Local N1) y precios bimonetarios en $ USD y Bs. BCV.',
    badge_texto: 'BODEGÓN MODERNO · C.C. CIUDAD CATADOR LOCAL N1',
    boton_texto: 'Ver Ofertas del Día',
    boton_url: '/#ofertas',
    boton_secundario_texto: 'Explorar Catálogo',
    boton_secundario_url: '/catalogo',
    color_fondo: '#081229',
    activo: true,
  },
  promo_1: {
    tipo: 'promo_1',
    titulo: 'Whiskies Escoceses',
    subtitulo: "Buchanan's, Old Parr, Chivas y Black Label al mejor precio oficial.",
    boton_texto: 'Ver selección',
    boton_url: '/catalogo/01/01',
    imagen_url: 'https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
  promo_2: {
    tipo: 'promo_2',
    titulo: 'Cervezas & Refrescos',
    subtitulo: 'Polar Pilsen, Solera, Corona y combos con hielo para tus celebraciones.',
    boton_texto: 'Ver cervezas frías',
    boton_url: '/catalogo/09',
    imagen_url: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
  promo_3: {
    tipo: 'promo_3',
    titulo: 'Víveres & Despensa',
    subtitulo: 'Harina P.A.N., arroz, aceites de oliva, salsas y productos esenciales para tu hogar.',
    boton_texto: 'Explorar víveres',
    boton_url: '/catalogo/11',
    imagen_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    activo: true,
  },
};
