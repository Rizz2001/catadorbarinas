'use client';

import { useState } from 'react';
import { Package, Save, TrendingUp } from 'lucide-react';
import { Switch } from '@/components/admin/ui';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { StoreConfig, TrendCategoryTab, WeeklyTrendsCmsConfig } from '@/types';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { cn } from '@/lib/utils';

interface WeeklyTrendsManagerProps {
  config: WeeklyTrendsCmsConfig;
  onChange: (next: WeeklyTrendsCmsConfig) => void;
  onConfigSaved: (saved: StoreConfig) => void;
}

export function WeeklyTrendsManager({
  config,
  onChange,
  onConfigSaved,
}: WeeklyTrendsManagerProps) {
  const showToast = useToast();
  const [saving, setSaving] = useState(false);
  const [previewTab, setPreviewTab] = useState<TrendCategoryTab>('nuevos');

  const updateTabLabel = (id: TrendCategoryTab, label: string) => {
    onChange({
      ...config,
      tabs: config.tabs.map((t) => (t.id === id ? { ...t, label } : t)),
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized: WeeklyTrendsCmsConfig = {
        ...config,
        title: config.title.trim() || 'Tendencias de la Semana',
        subtitle: config.subtitle.trim(),
        maxItems: Math.min(12, Math.max(2, Number(config.maxItems) || 4)),
        tabs: config.tabs.map((t) => ({
          ...t,
          label: t.label.trim() || t.id,
        })),
      };

      const saved = await useStoreConfigStore.getState().updateConfig({
        seccion_tendencias_activa: normalized.active,
        seccion_tendencias_titulo: normalized.title,
        seccion_tendencias_subtitulo: normalized.subtitle,
        weekly_trends_config: normalized,
      });

      onConfigSaved(saved);
      showToast({ body: 'Sección Tendencias y Novedades guardada en portada.' });
    } catch (err) {
      showToast({
        body: err instanceof Error ? err.message : 'Error guardando Tendencias y Novedades.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-200 text-catador-blue flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 tracking-tight">
              Sección Tendencias y Novedades
            </h2>
            <p className="text-xs text-slate-500">
              Edita el título, las 3 pestañas (Más Vendidos, En Oferta, Novedades) y previsualiza el bloque real.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Switch
            label={config.active ? 'Visible' : 'Oculta'}
            labelPosition="start"
            size="sm"
            value={config.active}
            onChange={(active) => onChange({ ...config, active })}
          />
          <Button
            onClick={handleSave}
            isLoading={saving}
            variant="primary"
            label="Guardar Sección"
            icon={<Save className="h-4 w-4" strokeWidth={1.5} />}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">Título Principal</label>
          <input
            type="text"
            value={config.title}
            onChange={(e) => onChange({ ...config, title: e.target.value })}
            className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-900"
          />
        </div>

        <div className="md:col-span-5">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">Subtítulo</label>
          <input
            type="text"
            value={config.subtitle}
            onChange={(e) => onChange({ ...config, subtitle: e.target.value })}
            className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">Máx. Tarjetas</label>
          <input
            type="number"
            min={2}
            max={12}
            value={config.maxItems}
            onChange={(e) =>
              onChange({ ...config, maxItems: Math.min(12, Math.max(2, Number(e.target.value) || 4)) })
            }
            className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-900 tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {config.tabs.map((tab, idx) => (
          <div key={tab.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
            <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
              Nombre de la pestaña #{idx + 1}
            </label>
            <input
              type="text"
              value={tab.label}
              onChange={(e) => updateTabLabel(tab.id, e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-900"
            />
          </div>
        ))}
      </div>

      {/* Vista Previa en Vivo del bloque Tendencias de la Semana */}
      <div className={cn('rounded-2xl border border-slate-200 bg-[#F7F8FA] p-3.5 space-y-3', !config.active && 'opacity-50')}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-catador-blue block">
              Vista previa de portada
            </span>
            <h3 className="text-sm font-black text-slate-900">{config.title || 'Tendencias de la Semana'}</h3>
            {config.subtitle && <p className="text-[11px] text-slate-500">{config.subtitle}</p>}
          </div>

          <div className="flex items-center gap-1 rounded-full bg-white border border-slate-200 p-1">
            {config.tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPreviewTab(t.id)}
                className={cn(
                  'px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer transition-colors',
                  previewTab === t.id ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Array.from({ length: Math.min(4, config.maxItems || 4) }).map((_, i) => (
            <div key={i} className="rounded-xl bg-white border border-slate-200 p-2.5 space-y-1.5">
              <div className="h-10 rounded-lg bg-[#F7F8FA] flex items-center justify-center text-slate-300">
                <Package className="h-4 w-4" />
              </div>
              <p className="text-[11px] font-bold text-slate-800 truncate">
                {config.tabs.find((t) => t.id === previewTab)?.label || 'Novedades'} #{i + 1}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
