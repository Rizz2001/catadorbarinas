import { FaqItem, Product, StoreConfig } from '@/types';
import { APP_CONFIG, OFFICIAL_LOGO_PATH } from '@/constants/config';
import { STORE_OPEN_HOUR, STORE_OPEN_MINUTE, STORE_CLOSE_HOUR, STORE_CLOSE_MINUTE } from '@/lib/schedule';

export const BARINAS_DELIVERY_ZONES = [
  'Alto Barinas',
  'Centro de Barinas',
  'La Cinqueña',
  'Ciudad Tavacare',
  'Los Pozones',
  'Ciudad Varyná',
  'Don Samuel',
  'El Cambio',
  'La Carolina',
  'Llano Alto',
  'Palma de Oro',
  'Punta Gorda',
] as const;

export const LOCAL_SEO_DEFAULTS = {
  title: 'Gran Catador · Licorería, Licores y Bodegón en Barinas',
  description:
    'Compra licores, whisky, ron, cervezas, vinos, snacks y víveres en Barinas a tasa BCV. Por unidad o caja cerrada con delivery GPS en grancatador.com.',
  ogDescription:
    'Licorería y bodegón en Barinas: whisky, ron, cervezas, vinos, snacks y víveres en $ USD y Bs. BCV. Delivery GPS en Alto Barinas, Centro y toda la ciudad.',
  whatsappInquiry:
    'Hola Gran Catador (EL CATADOR.), vi su página web grancatador.com y quiero consultar disponibilidad de licores, bodegón y delivery en Barinas.',
} as const;

export const LOCAL_FAQ_FALLBACKS: FaqItem[] = [
  {
    id: 'faq-local-1',
    categoria: 'Delivery y Cobertura en Barinas',
    pregunta: '¿A qué zonas de Barinas hacen delivery y cuánto tarda el envío?',
    respuesta:
      'Realizamos delivery en toda Barinas: Alto Barinas, Centro, La Cinqueña, Ciudad Tavacare, Los Pozones, Ciudad Varyná, El Cambio y La Carolina. El costo se calcula automáticamente por distancia GPS desde C.C. Ciudad Catador y el tiempo estimado es menor a 45 minutos.',
    orden: 1,
    activo: true,
  },
  {
    id: 'faq-local-2',
    categoria: 'Pagos y Tasa BCV',
    pregunta: '¿Qué métodos de pago aceptan y a qué tasa calculan los bolívares?',
    respuesta:
      'Aceptamos Pago Móvil, Transferencia Bancaria, Zelle y Efectivo en USD. Todos los precios en Bolívares (Bs.) están sincronizados automáticamente con la tasa oficial vigente del Banco Central de Venezuela (BCV).',
    orden: 2,
    activo: true,
  },
  {
    id: 'faq-local-3',
    categoria: 'Horarios y Retiro en Tienda',
    pregunta: '¿Cuál es el horario de pedidos y dónde está ubicado el bodegón?',
    respuesta:
      'Atendemos pedidos en línea de Lunes a Domingo de 8:00 AM a 8:40 PM (hora de Venezuela). También puedes elegir Retiro Pick-Up gratis en nuestra sede: Av. San Silvestre detrás de la Ciudad Deportiva, C.C. Ciudad Catador Local N1, Barinas.',
    orden: 3,
    activo: true,
  },
  {
    id: 'faq-local-4',
    categoria: 'Compras por Unidad y Caja',
    pregunta: '¿Puedo comprar licores, cervezas y snacks por unidad o por caja cerrada?',
    respuesta:
      'Sí. Nuestro inventario conectado en tiempo real te permite elegir entre compra Por Unidad o Por Caja/Bulto cerrado con descuento por volumen y stock garantizado directo de almacén.',
    orden: 4,
    activo: true,
  },
];

/**
 * Recorta textos SEO respetando límites recomendados por Google sin cortar palabras.
 */
export function truncateMeta(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const clean = lastSpace > Math.floor(maxLength * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${clean.replace(/[.,;:\-–]+$/, '')}…`;
}

/**
 * Genera URL oficial de Google Maps basada en coordenadas GPS reales del bodegón.
 */
export function buildGoogleMapsUrl(
  lat?: number | null,
  lng?: number | null
): string {
  const safeLat = typeof lat === 'number' && Number.isFinite(lat) ? lat : 8.6226;
  const safeLng = typeof lng === 'number' && Number.isFinite(lng) ? lng : -70.2075;
  return `https://www.google.com/maps/search/?api=1&query=${safeLat},${safeLng}`;
}

/**
 * Normaliza el teléfono venezolano y construye enlace directo de WhatsApp con mensaje prellenado.
 */
export function buildWhatsAppUrl(
  rawPhone?: string | null,
  message: string = LOCAL_SEO_DEFAULTS.whatsappInquiry
): string {
  const digits = (rawPhone || APP_CONFIG.whatsappNumber).replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `58${digits.slice(1)}` : digits || APP_CONFIG.whatsappNumber;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

function toAbsUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return `${APP_CONFIG.siteUrl}${OFFICIAL_LOGO_PATH}`;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl;
  return `${APP_CONFIG.siteUrl}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

/**
 * Datos estructurados LocalBusiness (LiquorStore + GroceryStore) sincronizados con CMS.
 */
export function buildLocalBusinessJsonLd(storeConfig?: StoreConfig | null) {
  const storeName = storeConfig?.nombre_tienda || APP_CONFIG.name;
  const legalName = storeConfig?.razon_social || APP_CONFIG.legalName;
  const addressText = storeConfig?.direccion_fisica || APP_CONFIG.address;
  const phone = storeConfig?.telefono_atencion || APP_CONFIG.phone;
  const lat = typeof storeConfig?.tienda_lat === 'number' ? storeConfig.tienda_lat : 8.6226;
  const lng = typeof storeConfig?.tienda_lng === 'number' ? storeConfig.tienda_lng : -70.2075;
  const opens = `${String(STORE_OPEN_HOUR).padStart(2, '0')}:${String(STORE_OPEN_MINUTE).padStart(2, '0')}`;
  const closes = `${String(STORE_CLOSE_HOUR).padStart(2, '0')}:${String(STORE_CLOSE_MINUTE).padStart(2, '0')}`;
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim();

  const paymentAccepted = [
    'Pago Móvil',
    storeConfig?.transferencia_activa !== false ? 'Transferencia Bancaria' : null,
    'Zelle',
    'Efectivo USD',
  ]
    .filter(Boolean)
    .join(', ');

  return {
    '@context': 'https://schema.org',
    '@type': ['LiquorStore', 'GroceryStore'],
    '@id': `${APP_CONFIG.siteUrl}/#localbusiness`,
    name: storeName,
    alternateName: [
      'Gran Catador',
      'Gran Catador Barinas',
      'Licorería Gran Catador Barinas',
      'El Catador Barinas',
      'Bodegón del Catador',
    ],
    legalName,
    url: APP_CONFIG.siteUrl,
    image: toAbsUrl(storeConfig?.logo_url || OFFICIAL_LOGO_PATH),
    logo: toAbsUrl(storeConfig?.logo_url || OFFICIAL_LOGO_PATH),
    description: LOCAL_SEO_DEFAULTS.description,
    telephone: phone,
    priceRange: '$$',
    currenciesAccepted: 'USD, VES',
    paymentAccepted,
    hasMap: buildGoogleMapsUrl(lat, lng),
    address: {
      '@type': 'PostalAddress',
      streetAddress: addressText,
      addressLocality: 'Barinas',
      addressRegion: 'Barinas',
      postalCode: '5201',
      addressCountry: 'VE',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: lat,
      longitude: lng,
    },
    areaServed: [
      { '@type': 'City', name: 'Barinas' },
      ...BARINAS_DELIVERY_ZONES.map((zone) => ({
        '@type': 'Place',
        name: `${zone}, Barinas`,
      })),
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Catálogo de Licores, Cervezas y Bodegón en Barinas',
      itemListElement: [
        { '@type': 'OfferCatalog', name: 'Licores, Whiskies y Rones en Barinas' },
        { '@type': 'OfferCatalog', name: 'Cervezas Frías y Hielo por Caja en Barinas' },
        { '@type': 'OfferCatalog', name: 'Vinos y Espumantes en Barinas' },
        { '@type': 'OfferCatalog', name: 'Snacks Importados, Refrescos y Víveres' },
      ],
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens,
        closes,
      },
    ],
    ...(instagramUrl ? { sameAs: [instagramUrl] } : {}),
  };
}

/**
 * Schema WebSite con SearchAction hacia el buscador real del catálogo.
 */
export function buildWebSiteJsonLd(storeName: string = APP_CONFIG.name) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${APP_CONFIG.siteUrl}/#website`,
    name: storeName,
    url: APP_CONFIG.siteUrl,
    inLanguage: 'es-VE',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${APP_CONFIG.siteUrl}/buscar?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Schema FAQPage vinculado a preguntas frecuentes reales.
 */
export function buildFaqJsonLd(faqs: FaqItem[]) {
  const validFaqs = faqs.filter((f) => f.pregunta?.trim() && f.respuesta?.trim());
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validFaqs.map((item) => ({
      '@type': 'Question',
      name: item.pregunta.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.respuesta.trim(),
      },
    })),
  };
}

/**
 * Schema BreadcrumbList para navegación estructurada en Google.
 */
export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http')
        ? item.path
        : `${APP_CONFIG.siteUrl}${item.path.startsWith('/') ? item.path : `/${item.path}`}`,
    })),
  };
}

/**
 * Schema Product enriquecido para fichas individuales.
 */
export function buildProductJsonLd(product: Product, storeName = APP_CONFIG.legalName) {
  const productUrl = `${APP_CONFIG.siteUrl}/producto/${product.id}${
    product.codGrupo ? `?grupo=${encodeURIComponent(product.codGrupo)}` : ''
  }`;
  const validImages = (product.images || []).filter(Boolean).map((img) => toAbsUrl(img));
  const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku || product.id,
    description:
      product.description ||
      `${product.name} disponible por unidad o caja cerrada en ${storeName}, Barinas con delivery GPS.`,
    category: product.category,
    url: productUrl,
    image: validImages.length > 0 ? validImages : [toAbsUrl(OFFICIAL_LOGO_PATH)],
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Gran Catador · EL CATADOR.',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'USD',
      price: product.priceUsd.toFixed(2),
      priceValidUntil,
      availability:
        product.inStock || product.allowBackorder
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      areaServed: 'Barinas, Venezuela',
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'VE',
          addressRegion: 'Barinas',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 0,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 1,
            maxValue: 1,
            unitCode: 'HUR',
          },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'VE',
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
      },
      seller: {
        '@type': 'Organization',
        name: storeName,
      },
    },
  };
}

/**
 * Schema ItemList para mostrar catálogo destacado visible en portada o categorías.
 */
export function buildCatalogItemListJsonLd(
  products: Product[],
  maxItems = 12,
  listName = 'Licores y productos destacados en Gran Catador Barinas'
) {
  const slice = products.filter((p) => p.inStock || p.allowBackorder).slice(0, maxItems);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: slice.length,
    itemListElement: slice.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${APP_CONFIG.siteUrl}/producto/${product.id}${
        product.codGrupo ? `?grupo=${encodeURIComponent(product.codGrupo)}` : ''
      }`,
      name: product.name,
    })),
  };
}
