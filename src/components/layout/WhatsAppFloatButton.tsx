'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { buildWhatsAppUrl, LOCAL_SEO_DEFAULTS } from '@/lib/seo';

export function WhatsAppFloatButton() {
  const pathname = usePathname();
  const storeConfig = useStoreConfigStore((state) => state.config);

  if (pathname.startsWith('/admin') || pathname.startsWith('/checkout')) {
    return null;
  }

  const href = buildWhatsAppUrl(
    storeConfig?.telefono_atencion,
    LOCAL_SEO_DEFAULTS.whatsappInquiry
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar disponibilidad y delivery en Barinas por WhatsApp"
      className="fixed bottom-[76px] md:bottom-6 right-3 sm:right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.97] text-white min-h-[48px] px-4 py-2.5 shadow-lg shadow-emerald-950/25 border border-white/25 transition-all"
    >
      <MessageCircle className="h-5 w-5 shrink-0 fill-current" strokeWidth={1.75} />
      <span className="hidden sm:inline text-xs font-black tracking-tight whitespace-nowrap">
        Pedir por WhatsApp
      </span>
    </a>
  );
}
