'use client';

import { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { Switch } from '@/components/admin/ui';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { StoreConfig, TrustBadgeNode } from '@/types';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { DynamicLucideIcon } from '@/components/ui';
import { cn } from '@/lib/utils';
import { TrustBadgeEditorRow } from './TrustBadgeEditorRow';

interface TrustBadgesManagerProps {
  badges: TrustBadgeNode[];
  active: boolean;
  onBadgesChange: (next: TrustBadgeNode[]) => void;
  onActiveChange: (active: boolean) => void;
  onConfigSaved: (saved: StoreConfig) => void;
}

export function TrustBadgesManager({
  badges,
  active,
  onBadgesChange,
  onActiveChange,
  onConfigSaved,
}: TrustBadgesManagerProps) {
  const showToast = useToast();
  const [saving, setSaving] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const updateBadge = (idx: number, patch: Partial<TrustBadgeNode>) => {
    onBadgesChange(badges.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleAdd = () => {
    onBadgesChange([
      ...badges,
      {
        id: `trust-${Date.now()}`,
        figura: 'Nuevo Dato',
        titulo: 'Garantía Oficial',
        subtitulo: 'Describe el beneficio operativo para tus clientes.',
        icon: 'ShieldCheck',
        href: '',
      },
    ]);
    setExpandedIndex(badges.length);
  };

  const handleDelete = (idx: number) => {
    onBadgesChange(badges.filter((_, i) => i !== idx));
    setExpandedIndex((prev) => (prev === idx ? null : prev && prev > idx ? prev - 1 : prev));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized = badges.map((item, idx) => ({
        ...item,
        id: item.id || `trust-${idx + 1}`,
        figura: item.figura.trim() || 'Garantía',
        titulo: item.titulo.trim() || 'Beneficio',
        subtitulo: item.subtitulo.trim(),
        icon: item.icon?.trim() || 'ShieldCheck',
        href: item.href?.trim() || undefined,
      }));
      const saved = await useStoreConfigStore.getState().updateConfig({
        seccion_confianza_activa: active,
        metricas_confianza: normalized,
      });
      onConfigSaved(saved);
      showToast({ body: 'Pilares de confianza guardados y publicados en portada.' });
    } catch (err) {
      showToast({
        body: err instanceof Error ? err.message : 'Error guardando pilares de confianza.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-black text-slate-900 tracking-tight">
            Barra de Garantías de la Tienda (4 Pilares)
          </h2>
          <p className="text-xs text-slate-500">
            Muestra a tus clientes tus tiempos de entrega, tasa BCV, stock y métodos de pago.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Switch
            label={active ? 'Visible' : 'Oculta'}
            labelPosition="start"
            size="sm"
            value={active}
            onChange={onActiveChange}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="min-h-[38px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Agregar Pilar</span>
          </button>

          <Button
            onClick={handleSave}
            isLoading={saving}
            variant="primary"
            label="Guardar Garantías"
            icon={<Save className="h-4 w-4" strokeWidth={1.5} />}
          />
        </div>
      </div>

      {/* Vista previa interactiva de la Barra de Garantías */}
      <div className={cn('rounded-2xl border border-slate-200 bg-[#F7F8FA] p-3 space-y-2', !active && 'opacity-50')}>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
          Vista previa en portada (clic en un pilar para editar)
        </span>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {badges.map((badge, idx) => (
            <button
              key={badge.id || idx}
              type="button"
              onClick={() => setExpandedIndex(idx)}
              className={cn(
                'rounded-xl bg-white p-2.5 text-left border-2 transition-all cursor-pointer flex items-start gap-2',
                expandedIndex === idx
                  ? 'border-[#0F172A] ring-2 ring-[#0F172A]/10'
                  : 'border-slate-200/80 hover:border-slate-300'
              )}
            >
              <div className="h-7 w-7 rounded-lg bg-[#FEF3C7] border border-[#EB9C53]/60 flex items-center justify-center text-[#0F172A] shrink-0">
                <DynamicLucideIcon name={badge.icon} fallback="ShieldCheck" className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[9px] font-black uppercase text-[#8B3E03] block truncate">
                  {badge.figura || `Pilar #${idx + 1}`}
                </span>
                <span className="text-[11px] font-black text-slate-900 block truncate">
                  {badge.titulo || 'Título'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {badges.map((badge, idx) => (
          <TrustBadgeEditorRow
            key={badge.id || idx}
            badge={badge}
            index={idx}
            isOpen={expandedIndex === idx}
            onToggleOpen={() => setExpandedIndex((prev) => (prev === idx ? null : idx))}
            onChange={(patch) => updateBadge(idx, patch)}
            onDelete={() => handleDelete(idx)}
          />
        ))}
      </div>
    </section>
  );
}
