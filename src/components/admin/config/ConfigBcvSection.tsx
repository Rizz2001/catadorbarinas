'use client';

import React, { useState } from 'react';
import { RefreshCw, Coins, AlertCircle, Check } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Switch } from '@/components/admin/ui';
import { StoreConfig } from '@/types';
import { useBcvStore } from '@/store/useBcvStore';

interface ConfigBcvSectionProps {
  form: Partial<StoreConfig>;
  onChange: (patch: Partial<StoreConfig>) => void;
  onQuickSaveBcv?: (useManual: boolean, manualRate: number | null) => Promise<void>;
}

export function ConfigBcvSection({
  form,
  onChange,
  onQuickSaveBcv,
}: ConfigBcvSectionProps) {
  const { rateInfo, fetchRate, isLoading, error } = useBcvStore();
  const [savingManual, setSavingManual] = useState(false);
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const effectiveManualInput =
    typeof form.bcv_tasa_manual === 'number' && form.bcv_tasa_manual > 0
      ? form.bcv_tasa_manual
      : Number(rateInfo.rate.toFixed(2));

  const handleToggleManual = async (checked: boolean) => {
    const nextRate = checked ? effectiveManualInput : form.bcv_tasa_manual ?? null;
    onChange({
      bcv_usar_manual: checked,
      ...(checked ? { bcv_tasa_manual: effectiveManualInput } : {}),
    });

    if (onQuickSaveBcv) {
      setSavingManual(true);
      try {
        await onQuickSaveBcv(checked, nextRate);
      } finally {
        setSavingManual(false);
      }
    }
  };

  const handleApplyManualNow = async () => {
    if (!onQuickSaveBcv || effectiveManualInput <= 0) return;
    setSavingManual(true);
    try {
      await onQuickSaveBcv(true, effectiveManualInput);
    } finally {
      setSavingManual(false);
    }
  };

  const isManualActive = rateInfo.source === 'Oficial' || Boolean(form.bcv_usar_manual);
  const hasUnappliedManualChange =
    Boolean(form.bcv_usar_manual) &&
    effectiveManualInput > 0 &&
    (rateInfo.source !== 'Oficial' || Math.abs(effectiveManualInput - rateInfo.rate) >= 0.005);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <div className="flex items-center gap-2">
          <Coins className="h-4 w-4 text-catador-amber" strokeWidth={1.5}/>
          <h2 className="text-xs font-black uppercase text-slate-900 tracking-wider">
            Control de Tasa Oficial BCV
          </h2>
        </div>

        <Button
          label="Sincronizar DolarApi"
          variant="secondary"
          size="sm"
          icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5}/>}
          isLoading={isLoading}
          onClick={() => void fetchRate(true)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3.5 space-y-1">
          <span className="text-[10px] uppercase font-bold text-catador-blue tracking-wider block">
            {isManualActive
              ? 'Tasa BCV Vigente (Manual CMS)'
              : 'Tasa Oficial BCV Actual (DolarApi)'}
          </span>
          <div className="text-2xl font-black text-catador-blue tabular-nums">
            Bs. {rateInfo.rate.toFixed(2)} / $
          </div>
          <p className="text-[10px] text-slate-500" suppressHydrationWarning>
            Última actualización:{' '}
            {mounted ? new Date(rateInfo.lastUpdated).toLocaleString('es-VE') : 'Sincronizada'} ({rateInfo.source})
          </p>
          {error && (
            <p className="text-[10px] font-semibold text-amber-700">{error}</p>
          )}
        </div>

        <div className="space-y-3">
          <Switch
            label="Forzar Tasa BCV Manual Fija"
            description="Se aplica al instante al activar o desactivar"
            value={Boolean(form.bcv_usar_manual)}
            disabled={savingManual}
            onChange={(checked) => void handleToggleManual(checked)}
          />

          {form.bcv_usar_manual && (
            <div className="space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <label className="block font-bold text-slate-700 text-xs">
                  Tasa Manual Personalizada (Bs. / USD)
                </label>
                {hasUnappliedManualChange && (
                  <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-black text-amber-900">
                    Pendiente por aplicar
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={form.bcv_tasa_manual ?? effectiveManualInput}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    onChange({ bcv_tasa_manual: Number.isFinite(parsed) ? parsed : 0 });
                  }}
                  className="flex-1 rounded-xl border border-amber-300 bg-amber-50/30 p-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-catador-amber/20 tabular-nums"
                  placeholder="Ej: 950.00"
                />
                {onQuickSaveBcv && (
                  <Button
                    type="button"
                    label={savingManual ? 'Aplicando...' : 'Aplicar ahora'}
                    variant="primary"
                    size="sm"
                    icon={<Check className="h-3.5 w-3.5" strokeWidth={2} />}
                    isLoading={savingManual}
                    isDisabled={savingManual || effectiveManualInput <= 0}
                    onClick={() => void handleApplyManualNow()}
                  />
                )}
              </div>
              <p className="flex items-center gap-1 text-[10px] text-amber-700 font-medium">
                <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={1.5}/>
                Al presionar &quot;Aplicar ahora&quot;, toda la tienda y las sesiones abiertas se actualizan al instante.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
