'use client';

import { PauseCircle, ShoppingBag } from 'lucide-react';
import { Switch } from '@/components/admin/ui';
import { StoreConfig } from '@/types';
import { cn } from '@/lib/utils';

interface ConfigWebPurchasesCardProps {
  form: StoreConfig;
  toggling: boolean;
  onToggleActive: (checked: boolean) => void;
  onMessageChange: (msg: string) => void;
}

/**
 * Interruptor maestro exclusivo para administradores que activa o pausa
 * todas las compras en línea desde la web con efecto inmediato.
 */
export function ConfigWebPurchasesCard({
  form,
  toggling,
  onToggleActive,
  onMessageChange,
}: ConfigWebPurchasesCardProps) {
  const isActive = form.compras_web_activas !== false;

  return (
    <section
      className={cn(
        'rounded-2xl border p-4 sm:p-5 shadow-2xs space-y-3 transition-colors',
        isActive ? 'border-emerald-200 bg-emerald-50/40' : 'border-amber-300 bg-amber-50/70'
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={cn(
              'h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border',
              isActive
                ? 'bg-emerald-100 border-emerald-200 text-emerald-700'
                : 'bg-amber-100 border-amber-300 text-amber-800'
            )}
          >
            {isActive ? (
              <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <PauseCircle className="h-5 w-5" strokeWidth={1.75} />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xs sm:text-sm font-black text-slate-900">
                Estado de Compras en la Web
              </h2>
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold border',
                  isActive
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-amber-100 text-amber-900 border-amber-300'
                )}
              >
                {isActive ? 'Activas (Recibiendo Pedidos)' : 'Pausadas (Solo Catálogo)'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              {isActive
                ? 'Los clientes pueden finalizar pedidos desde el carrito y checkout dentro del horario oficial (8:00 AM - 8:40 PM).'
                : 'El catálogo sigue visible con sus precios, pero el pago y la creación de órdenes están bloqueados hasta que lo reactives.'}
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <Switch
            label={toggling ? 'Actualizando...' : isActive ? 'Compras Activas' : 'Compras Pausadas'}
            labelPosition="start"
            size="md"
            isDisabled={toggling}
            value={isActive}
            onChange={onToggleActive}
          />
        </div>
      </div>

      {!isActive && (
        <div className="pt-2 border-t border-amber-200/80 space-y-1.5">
          <label className="block text-[11px] font-bold text-amber-950">
            Mensaje visible para los clientes mientras las compras estén pausadas (Opcional):
          </label>
          <input
            type="text"
            value={form.compras_pausadas_mensaje || ''}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Ej: Estamos actualizando inventario por hoy. Puedes consultar disponibilidad por WhatsApp."
            className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
          />
          <p className="text-[11px] text-amber-900/80">
            El interruptor guarda al instante; si editas este texto personalizado, pulsa <strong>Guardar cambios</strong>.
          </p>
        </div>
      )}
    </section>
  );
}
