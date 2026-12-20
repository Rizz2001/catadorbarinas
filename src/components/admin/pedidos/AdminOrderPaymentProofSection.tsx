'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, Check, CheckCircle, Copy, ExternalLink } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { EstadoPago, PedidoConDetalles } from '@/types';
import { cn } from '@/lib/utils';

interface AdminOrderPaymentProofSectionProps {
  order: PedidoConDetalles;
  isUpdating?: boolean;
  onUpdatePagoStatus?: (estadoPago: EstadoPago) => Promise<void>;
}

/**
 * Tarjeta operativa de verificación financiera: muestra método, referencia,
 * captura de pago y botones contextuales para Aprobar o Rechazar el pago.
 */
export function AdminOrderPaymentProofSection({
  order,
  isUpdating = false,
  onUpdatePagoStatus,
}: AdminOrderPaymentProofSectionProps) {
  const [copiedRef, setCopiedRef] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);
  const [failedProofUrl, setFailedProofUrl] = useState<string | null>(null);

  if (!order.pago) return null;

  const proofUrl = order.pago.comprobante_url;
  const proofLoadError = Boolean(proofUrl && failedProofUrl === proofUrl);
  const isPending = order.estado_pago === 'pendiente';
  const isVerified = order.estado_pago === 'verificado';
  const isRejected = order.estado_pago === 'rechazado';

  const copyRef = (refText: string) => {
    navigator.clipboard.writeText(refText);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <>
      <div
        className={cn(
          'rounded-xl border p-3.5 space-y-3',
          isPending
            ? 'border-amber-300 bg-amber-50/40'
            : isVerified
            ? 'border-emerald-200 bg-emerald-50/30'
            : 'border-red-200 bg-red-50/30'
        )}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-extrabold text-slate-900 text-xs">
              Pago:{' '}
              <strong className="text-catador-blue">
                {(order.pago.metodo_pago || 'pago_movil').replaceAll('_', ' ').toUpperCase()}
              </strong>
            </span>
            <Badge
              variant={isVerified ? 'success' : isRejected ? 'error' : 'warning'}
              label={order.estado_pago.toUpperCase()}
            />
          </div>

          {order.pago.referencia && (
            <div className="flex items-center gap-1 tabular-nums">
              <span className="font-mono font-bold text-slate-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-xs">
                Ref: #{order.pago.referencia}
              </span>
              <button
                type="button"
                onClick={() => copyRef(order.pago?.referencia || '')}
                className="p-1.5 text-slate-500 hover:text-catador-blue cursor-pointer"
                title="Copiar referencia"
                aria-label="Copiar referencia"
              >
                {copiedRef ? (
                  <Check className="h-4 w-4 text-emerald-600" strokeWidth={1.5} />
                ) : (
                  <Copy className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          )}
        </div>

        {order.pago.billete_pago_usd && (
          <p className="text-xs text-slate-700 tabular-nums">
            Paga con billete de{' '}
            <strong className="text-emerald-700">${order.pago.billete_pago_usd}</strong> • Vuelto:{' '}
            <strong className="text-catador-blue">${order.pago.vuelto_calculado_usd || 0}</strong>
          </p>
        )}

        {proofUrl && (
          <div className="relative aspect-video max-h-[260px] w-full rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center">
            {proofLoadError ? (
              <div className="p-4 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-600">
                  No se pudo previsualizar la imagen del comprobante.
                </p>
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white px-3 py-2 text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Abrir comprobante en nueva pestaña</span>
                </a>
              </div>
            ) : (
              <>
                <Image
                  key={proofUrl}
                  src={proofUrl}
                  alt="Comprobante de pago"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 90vw, 520px"
                  className="object-contain cursor-pointer"
                  onClick={() => setShowProofModal(true)}
                  onError={() => setFailedProofUrl(proofUrl)}
                />
                <button
                  type="button"
                  onClick={() => setShowProofModal(true)}
                  className="absolute bottom-2 right-2 bg-slate-900/90 text-white min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Ampliar</span>
                </button>
              </>
            )}
          </div>
        )}

        {onUpdatePagoStatus && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              disabled={isUpdating || isVerified}
              onClick={() => onUpdatePagoStatus('verificado')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border min-h-[40px] px-3 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
                isVerified
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white border-emerald-300 text-emerald-700 hover:bg-emerald-50'
              )}
            >
              <CheckCircle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span>{isVerified ? 'Pago Aprobado' : 'Aprobar Pago'}</span>
            </button>

            <button
              type="button"
              disabled={isUpdating || isRejected}
              onClick={() => onUpdatePagoStatus('rechazado')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl border min-h-[40px] px-3 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
                isRejected
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white border-red-200 text-red-600 hover:bg-red-50'
              )}
            >
              <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span>{isRejected ? 'Pago Rechazado' : 'Rechazar Pago'}</span>
            </button>
          </div>
        )}
      </div>

      {proofUrl && (
        <Dialog
          isOpen={showProofModal}
          onOpenChange={(open) => setShowProofModal(open)}
          width={720}
          purpose="info"
        >
          <Layout
            height="auto"
            header={
              <DialogHeader
                title={`Comprobante — Orden #${order.numero_orden}`}
                subtitle={order.pago.referencia ? `Referencia #${order.pago.referencia}` : undefined}
                onOpenChange={(open) => setShowProofModal(open)}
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
      )}
    </>
  );
}
