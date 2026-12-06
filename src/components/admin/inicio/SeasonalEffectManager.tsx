'use client';

import { useState } from 'react';
import { CalendarHeart, Crown, Flower2, Ghost, PartyPopper, Save, Snowflake, Sparkles } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { Switch } from '@/components/admin/ui';
import { SeasonalOverlay } from '@/components/layout';
import { getSeasonalThemePreset, SEASONAL_INTENSITY_CONFIG, SEASONAL_THEMES } from '@/constants/seasonal-effects';
import { resolveSeasonalEffect } from '@/lib/seasonalCanvas';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import type { StoreConfig } from '@/types';
import type { SeasonalEffectConfig, SeasonalIntensity, SeasonalThemeId } from '@/types/seasonal';
import { cn } from '@/lib/utils';

const THEME_ICONS: Record<Exclude<SeasonalThemeId, 'none'>, typeof Snowflake> = {
  navidad: Snowflake,
  carnaval: PartyPopper,
  halloween: Ghost,
  pascua: Flower2,
  san_valentin: CalendarHeart,
  ano_nuevo: Crown,
};

interface SeasonalEffectManagerProps {
  initialEffect?: SeasonalEffectConfig | null;
  onConfigSaved: (saved: StoreConfig) => void;
}

/**
 * Panel CMS para activar y previsualizar efectos estacionales en la tienda pública
 * (Navidad/Nieve, Carnavales, Halloween, Pascuas, San Valentín y Año Nuevo).
 */
export function SeasonalEffectManager({ initialEffect, onConfigSaved }: SeasonalEffectManagerProps) {
  const showToast = useToast();
  const [effect, setEffect] = useState<SeasonalEffectConfig>(() => resolveSeasonalEffect(initialEffect));
  const [saving, setSaving] = useState(false);

  const selectedPreset = getSeasonalThemePreset(effect.theme);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await useStoreConfigStore.getState().updateConfig({ efecto_temporada: effect });
      onConfigSaved(saved);
      showToast({
        body: effect.active
          ? `Efecto "${selectedPreset?.name || effect.theme}" activado en la tienda.`
          : 'Efecto de temporada desactivado en la tienda.',
      });
    } catch (err) {
      showToast({
        body: err instanceof Error ? err.message : 'No se pudo guardar el efecto de temporada.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-5 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500 shrink-0" strokeWidth={1.75} />
            <span>Efectos Visuales de Temporada</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Decora la tienda según la época (Nieve, Carnavales, Halloween, Pascuas...) sin bloquear clics ni compras.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Switch
              label="Activo en tienda"
              size="sm"
              labelPosition="start"
              value={effect.active}
              onChange={(active) => setEffect((prev) => ({ ...prev, active }))}
            />
          </div>
          <Button
            type="button"
            label={saving ? 'Guardando...' : 'Guardar Efecto'}
            variant="primary"
            size="sm"
            icon={<Save className="h-3.5 w-3.5" strokeWidth={1.75} />}
            isLoading={saving}
            onClick={() => void handleSave()}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div>
            <span className="text-xs font-bold text-slate-700 block mb-2">1. Elige la temática estacional</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SEASONAL_THEMES.map((preset) => {
                const Icon = THEME_ICONS[preset.id];
                const isSelected = effect.theme === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setEffect((prev) => ({ ...prev, theme: preset.id }))}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer min-w-0',
                      isSelected
                        ? 'border-[#00227B] bg-blue-50/50 ring-2 ring-[#00227B]/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    )}
                  >
                    <div
                      className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: preset.previewBg }}
                    >
                      <Icon className="h-4 w-4" style={{ color: preset.badgeColor }} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 block truncate">{preset.name}</span>
                      <span className="text-[11px] text-slate-500 line-clamp-2 leading-snug">{preset.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-700 block mb-2">2. Intensidad de partículas</span>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(SEASONAL_INTENSITY_CONFIG) as SeasonalIntensity[]).map((key) => {
                const cfg = SEASONAL_INTENSITY_CONFIG[key];
                const isSelected = effect.intensity === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEffect((prev) => ({ ...prev, intensity: key }))}
                    className={cn(
                      'rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer min-w-0',
                      isSelected
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    )}
                  >
                    <span className="text-xs font-bold block">{cfg.label}</span>
                    <span className={cn('text-[11px] block mt-0.5 truncate', isSelected ? 'text-slate-300' : 'text-slate-500')}>
                      {cfg.desktopCount} partículas
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-2 min-w-0">
          <span className="text-xs font-bold text-slate-700 block">Vista previa en vivo</span>
          <div
            className="relative h-64 rounded-2xl overflow-hidden border border-slate-200 flex flex-col items-center justify-center p-5 text-center"
            style={{ backgroundColor: selectedPreset?.previewBg || '#0F172A' }}
          >
            <SeasonalOverlay contained overrideEffect={{ ...effect, active: true }} />
            <div className="relative z-20 space-y-1.5 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                {effect.active ? 'Visible en toda la tienda' : 'En pausa (solo vista previa)'}
              </span>
              <h3 className="text-base font-bold text-white">{selectedPreset?.name || 'EL CATADOR.'}</h3>
              <p className="text-xs text-slate-300 max-w-xs">
                Los botones, tarjetas y precios siguen 100% clickeables debajo del efecto.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
