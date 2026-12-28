'use client';

import { Truck, Store } from 'lucide-react';
import { DeliveryQuoteResult } from '@/types';
import { hasValidGpsCoordinates } from '@/lib/delivery';
import { useGpsLocator } from '@/hooks/useGpsLocator';
import { cn } from '@/lib/utils';
import { CHECKOUT_INPUT_CLASS, CHECKOUT_LABEL_CLASS } from './checkoutStyles';
import { CheckoutDeliveryQuoteCard } from './CheckoutDeliveryQuoteCard';

export interface DeliveryDataState {
  nombre: string;
  cedula: string;
  telefono: string;
  email: string;
  tipoEntrega: 'delivery' | 'pickup';
  direccion: string;
  zonaBarinas: string;
  notas: string;
  latitud?: number | null;
  longitud?: number | null;
}

interface CheckoutDeliveryFormProps {
  deliveryData: DeliveryDataState;
  onChange: (data: Partial<DeliveryDataState>) => void;
  deliveryQuote?: DeliveryQuoteResult;
  bcvRate?: number;
  storeAddress?: string;
}

/**
 * Paso 1 del Checkout: modalidad de entrega exclusivamente por GPS satelital
 * (o retiro gratis en sede) y datos de contacto del cliente.
 */
export function CheckoutDeliveryForm({
  deliveryData,
  onChange,
  deliveryQuote,
  bcvRate = 1,
  storeAddress = 'C.C. Ciudad Catador Local N1 · Barinas',
}: CheckoutDeliveryFormProps) {
  const { locatingGps, gpsStatus, gpsError, detectGps, clearGpsMessages } = useGpsLocator((lat, lng) => {
    onChange({
      latitud: lat,
      longitud: lng,
      direccion: `Ubicación GPS (${lat.toFixed(6)}, ${lng.toFixed(6)})`,
      zonaBarinas: '',
    });
  });

  const hasGps = hasValidGpsCoordinates(deliveryData.latitud, deliveryData.longitud);

  return (
    <div className="space-y-5">
      <div id="cotizar-delivery" className="space-y-4">
        <div className="grid grid-cols-2 rounded-xl bg-slate-100/80 p-1 gap-1">
          {[
            { id: 'delivery' as const, shortLabel: 'Delivery GPS', label: 'Delivery (Solo GPS)', icon: Truck },
            { id: 'pickup' as const, shortLabel: 'Retiro · Gratis', label: 'Retiro en Sede · Gratis', icon: Store },
          ].map(({ id, shortLabel, label, icon: Icon }) => {
            const active = deliveryData.tipoEntrega === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange({ tipoEntrega: id })}
                className={cn(
                  'min-h-[42px] px-2 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer',
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <Icon
                  className={cn('h-4 w-4 shrink-0', active ? 'text-catador-blue' : 'text-slate-400')}
                  strokeWidth={1.5}
                />
                <span className="sm:hidden truncate">{shortLabel}</span>
                <span className="hidden sm:inline truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {deliveryData.tipoEntrega === 'delivery' ? (
          deliveryQuote && (
            <CheckoutDeliveryQuoteCard
              deliveryQuote={deliveryQuote}
              bcvRate={bcvRate}
              hasGps={hasGps}
              latitud={deliveryData.latitud}
              longitud={deliveryData.longitud}
              locatingGps={locatingGps}
              gpsStatus={gpsStatus}
              gpsError={gpsError}
              onDetectGps={detectGps}
              onApplyManualGps={(lat, lng) => {
                clearGpsMessages();
                onChange({
                  latitud: lat,
                  longitud: lng,
                  direccion: `Ubicación GPS (${lat.toFixed(6)}, ${lng.toFixed(6)})`,
                  zonaBarinas: '',
                });
              }}
              onClearGps={() => {
                clearGpsMessages();
                onChange({
                  latitud: null,
                  longitud: null,
                  direccion: '',
                  zonaBarinas: '',
                });
              }}
            />
          )
        ) : (
          <div className="rounded-xl bg-slate-50/80 border border-gray-100 p-3.5 flex items-center gap-3">
            <Store className="h-5 w-5 text-catador-blue shrink-0" strokeWidth={1.5} />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900">Retiro Pick-Up sin costo</p>
              <p className="text-xs text-slate-500 truncate">{storeAddress}</p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 pt-4 space-y-3.5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Datos de quien recibe o retira
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className={CHECKOUT_LABEL_CLASS}>Nombre Completo *</label>
            <input
              type="text"
              required
              value={deliveryData.nombre}
              onChange={(e) => onChange({ nombre: e.target.value })}
              placeholder="Ej. Carlos Mendoza"
              className={CHECKOUT_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={CHECKOUT_LABEL_CLASS}>Cédula o RIF *</label>
            <input
              type="text"
              required
              value={deliveryData.cedula}
              onChange={(e) => onChange({ cedula: e.target.value })}
              placeholder="Ej. V-24123456"
              className={CHECKOUT_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={CHECKOUT_LABEL_CLASS}>Teléfono WhatsApp *</label>
            <input
              type="tel"
              required
              value={deliveryData.telefono}
              onChange={(e) => onChange({ telefono: e.target.value })}
              placeholder="Ej. 0414-5551234"
              className={CHECKOUT_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={CHECKOUT_LABEL_CLASS}>Correo Electrónico</label>
            <input
              type="email"
              value={deliveryData.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder="cliente@correo.com"
              className={CHECKOUT_INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={CHECKOUT_LABEL_CLASS}>Instrucciones al llegar (Opcional)</label>
          <input
            type="text"
            value={deliveryData.notas}
            onChange={(e) => onChange({ notas: e.target.value })}
            placeholder="Ej. Portón negro, piso 2, llamar al llegar..."
            className={CHECKOUT_INPUT_CLASS}
          />
        </div>
      </div>
    </div>
  );
}
