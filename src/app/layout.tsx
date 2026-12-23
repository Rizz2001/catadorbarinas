import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
});
import {
  Header,
  CartDrawer,
  BottomNav,
  Footer,
  CookieConsentBanner,
  SeasonalOverlay,
  WhatsAppFloatButton,
} from '@/components/layout';
import { getStoreConfigServer } from '@/services/cms.server';
import {
  APP_CONFIG,
  OFFICIAL_LOGO_VERSIONED,
  OFFICIAL_OG_IMAGE,
} from '@/constants/config';
import {
  buildLocalBusinessJsonLd,
  buildWebSiteJsonLd,
  LOCAL_SEO_DEFAULTS,
  truncateMeta,
} from '@/lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#001754',
};

export async function generateMetadata(): Promise<Metadata> {
  const storeConfig = await getStoreConfigServer();
  const storeName = storeConfig?.nombre_tienda || APP_CONFIG.name;
  const seoTitle = truncateMeta(LOCAL_SEO_DEFAULTS.title, 60);
  const seoDescription = truncateMeta(LOCAL_SEO_DEFAULTS.description, 155);
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

  return {
    metadataBase: new URL(APP_CONFIG.siteUrl),
    title: {
      default: seoTitle,
      template: `%s | Gran Catador · ${storeName} Barinas`,
    },
    description: seoDescription,
    alternates: {
      canonical: '/',
    },
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
    icons: {
      icon: [{ url: OFFICIAL_LOGO_VERSIONED, type: 'image/png' }],
      shortcut: [OFFICIAL_LOGO_VERSIONED],
      apple: [{ url: OFFICIAL_LOGO_VERSIONED, type: 'image/png' }],
    },
    appleWebApp: {
      capable: true,
      title: 'El Catador',
      statusBarStyle: 'black-translucent',
    },
    keywords: [
      'licores en Barinas',
      'licorería en Barinas',
      'bodegón en Barinas',
      'Gran Catador Barinas',
      'grancatador.com',
      'El Catador Barinas',
      'delivery de licores en Barinas',
      'licores a domicilio Barinas',
      'whisky en Barinas',
      'ron en Barinas',
      'cervezas por caja Barinas',
      'delivery en Alto Barinas',
      'productos importados Barinas',
      'comprar licores por caja Barinas',
      'precios BCV Barinas',
    ],
    openGraph: {
      title: seoTitle,
      description: LOCAL_SEO_DEFAULTS.ogDescription,
      url: APP_CONFIG.siteUrl,
      locale: 'es_VE',
      type: 'website',
      siteName: storeName,
      images: [{ ...OFFICIAL_OG_IMAGE }],
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description: LOCAL_SEO_DEFAULTS.ogDescription,
      images: [OFFICIAL_OG_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const storeConfig = await getStoreConfigServer();
  const storeName = storeConfig?.nombre_tienda || APP_CONFIG.name;
  const localBusinessJsonLd = buildLocalBusinessJsonLd(storeConfig);
  const webSiteJsonLd = buildWebSiteJsonLd(storeName);

  return (
    <html
      lang="es-VE"
      className={`${geistSans.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F8FA] text-slate-900 overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
        />
        <Header />
        <SeasonalOverlay initialEffect={storeConfig?.efecto_temporada} />
        <div className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
          {children}
        </div>
        <CartDrawer />
        <WhatsAppFloatButton />
        <CookieConsentBanner />
        <BottomNav />
        <Footer />
      </body>
    </html>
  );
}
