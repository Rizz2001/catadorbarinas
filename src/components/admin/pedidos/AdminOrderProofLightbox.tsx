'use client';

import Image from 'next/image';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';

interface AdminOrderProofLightboxProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  orderNumber: string;
  reference?: string | null;
  proofUrl: string;
}

export function AdminOrderProofLightbox({
  isOpen,
  onOpenChange,
  orderNumber,
  reference,
  proofUrl,
}: AdminOrderProofLightboxProps) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={720} purpose="info">
      <Layout
        height="auto"
        header={
          <DialogHeader
            title={`Comprobante — Orden #${orderNumber}`}
            subtitle={reference ? `Referencia #${reference}` : undefined}
            onOpenChange={onOpenChange}
            hasDivider
          />
        }
        content={
          <LayoutContent>
            <div className="relative w-full aspect-4/3 bg-slate-50 rounded-xl overflow-hidden border border-slate-200">
              <Image
                src={proofUrl}
                alt="Comprobante de pago ampliado"
                fill
                unoptimized
                sizes="(max-width: 768px) 95vw, 720px"
                className="object-contain p-2"
              />
            </div>
          </LayoutContent>
        }
      />
    </Dialog>
  );
}
