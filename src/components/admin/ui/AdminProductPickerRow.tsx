'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { Package } from 'lucide-react';
import { IMAGE_FALLBACKS } from '@/constants/config';
import { formatUsd } from '@/lib/currency';
import { cn } from '@/lib/utils';

interface AdminProductPickerRowProps {
  sku: string;
  name: string;
  imageUrl?: string;
  basePriceUsd?: number;
  highlighted?: boolean;
  actions: ReactNode;
}

/**
 * Fila reutilizable para selectores de productos en el CMS (Ofertas, Tendencias, Novedades).
 */
export function AdminProductPickerRow({
  sku,
  name,
  imageUrl,
  basePriceUsd,
  highlighted = false,
  actions,
}: AdminProductPickerRowProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-xl border p-2.5',
        highlighted ? 'border-blue-200/80 bg-blue-50/35' : 'border-slate-200 bg-white'
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="relative h-10 w-10 shrink-0 rounded-lg bg-slate-50 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl || IMAGE_FALLBACKS.product}
              alt={name}
              fill
              sizes="40px"
              className="object-contain p-1"
            />
          ) : (
            <Package className="h-4 w-4 text-slate-400 m-auto mt-3" strokeWidth={1.5} />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-black text-slate-900 truncate">{name}</p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            SKU {sku}
            {basePriceUsd !== undefined ? ` · Base ${formatUsd(basePriceUsd)}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">{actions}</div>
    </div>
  );
}
