'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { HeaderTopBar } from './HeaderTopBar';
import { HeaderMain } from './HeaderMain';
import { HeaderNav } from './HeaderNav';

export function Header() {
  const pathname = usePathname();

  // El CMS administrativo y el portal de pilotos disponen de su propia barra optimizada
  if (pathname.startsWith('/admin') || pathname.startsWith('/repartidor')) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 w-full shadow-xs">
      <HeaderTopBar />
      <HeaderMain />
      <Suspense fallback={<div className="hidden md:block h-[43px] bg-[#081229] border-b border-white/10" />}>
        <HeaderNav />
      </Suspense>
    </header>
  );
}
