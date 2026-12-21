'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Save, Tag } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { Switch } from '@/components/admin/ui';
import { StoreConfig } from '@/types';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { cn } from '@/lib/utils';
import { HomeSectionLivePreview, type HomePreviewSection } from '../config/HomeSectionLivePreview';

interface HomeSectionsAndFooterManagerProps {
  config: StoreConfig;
  onConfigSaved: (saved: StoreConfig) => void;
}

export function HomeSectionsAndFooterManager({
  config,
  onConfigSaved,
}: HomeSectionsAndFooterManagerProps) {
  const showToast = useToast();
  const [form, setForm] = useState<StoreConfig>(config);
  const [saving, setSaving] = useState(false);
  const [activePreview, setActivePreview] = useState<HomePreviewSection>('aliados');

  const updateForm = (patch: Partial<StoreConfig>) => setForm((prev) => ({ ...prev, ...patch }));

  const sectionCardClass = (section: HomePreviewSection, fullWidth = false) =>
    cn(
      'p-3.5 rounded-xl bg-slate-50 border space-y-2.5 transition-all',
      fullWidth && 'md:col-span-2',
      activePreview === section ? 'border-catador-blue/60 ring-2 ring-catador-blue/15' : 'border-slate-200'
    );

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await useStoreConfigStore.getState().updateConfig({
        seccion_aliados_activa: form.seccion_aliados_activa,
        seccion_aliados_titulo: form.seccion_aliados_titulo,
        catalogo_titulo: form.catalogo_titulo,
        catalogo_subtitulo: form.catalogo_subtitulo,
        footer_descripcion: form.footer_descripcion,
        footer_transparencia_texto: form.footer_transparencia_texto,
        footer_subdireccion: form.footer_subdireccion,
      });
      onConfigSaved(saved);
      showToast({ body: 'Títulos de secciones y pie de página guardados en la tienda.' });
    } catch (err) {
      showToast({
        body: err instanceof Error ? err.message : 'Error guardando secciones y footer.',
        type: 'error',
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
            Títulos de Secciones y Pie de Página (Footer)
          </h2>
          <p className="text-xs text-slate-500">
            Personaliza los encabezados del catálogo, empresas aliadas y textos legales del pie de página con vista previa en vivo.
          </p>
        </div>

        <Button
          type="button"
          label={saving ? 'Guardando...' : 'Guardar Textos'}
          variant="primary"
          icon={<Save className="h-4 w-4" strokeWidth={1.5} />}
          isLoading={saving}
          onClick={() => void handleSave()}
        />
      </div>

      <HomeSectionLivePreview
        form={form}
        activeSection={activePreview}
        onSelectSection={setActivePreview}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => setActivePreview('aliados')}
          onFocusCapture={() => setActivePreview('aliados')}
          className={sectionCardClass('aliados')}
        >
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-900 text-xs">Empresas y Marcas Aliadas</span>
            <Switch
              label="Visible"
              labelPosition="start"
              size="sm"
              value={form.seccion_aliados_activa !== false}
              onChange={(checked) => updateForm({ seccion_aliados_activa: checked })}
            />
          </div>
          <input
            type="text"
            value={form.seccion_aliados_titulo || ''}
            onChange={(e) => updateForm({ seccion_aliados_titulo: e.target.value })}
            placeholder="Empresas y Marcas Aliadas Oficiales"
            className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
          />
          <Link href="/admin/aliados" className="inline-flex items-center gap-1 text-[11px] font-bold text-catador-blue hover:underline">
            <span>Administrar logos de marcas (mínimo 6 activas)</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div
          onClick={() => setActivePreview('catalogo')}
          onFocusCapture={() => setActivePreview('catalogo')}
          className={sectionCardClass('catalogo')}
        >
          <div className="flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-catador-blue" strokeWidth={1.5} />
            <span className="font-black text-slate-900 text-xs">Encabezado del Catálogo en Vivo</span>
          </div>
          <input
            type="text"
            value={form.catalogo_titulo || ''}
            onChange={(e) => updateForm({ catalogo_titulo: e.target.value })}
            placeholder="Catálogo General Bodegón"
            className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
          />
          <input
            type="text"
            value={form.catalogo_subtitulo || ''}
            onChange={(e) => updateForm({ catalogo_subtitulo: e.target.value })}
            placeholder="Inventario en tiempo real sincronizado con precios oficiales"
            className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
          />
        </div>

        <div
          onClick={() => setActivePreview('footer')}
          onFocusCapture={() => setActivePreview('footer')}
          className={sectionCardClass('footer', true)}
        >
          <div className="border-b border-slate-200/80 pb-2">
            <span className="font-black text-slate-900 text-xs block">Pie de Página (Footer)</span>
            <span className="text-[11px] text-slate-500">
              Descripción de la empresa, nota de transparencia bimonetaria y dirección resumida.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Descripción Comercial:</label>
              <textarea
                rows={3}
                value={form.footer_descripcion || ''}
                onChange={(e) => updateForm({ footer_descripcion: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-600 block mb-1">Texto de Transparencia BCV:</label>
              <textarea
                rows={3}
                value={form.footer_transparencia_texto || ''}
                onChange={(e) => updateForm({ footer_transparencia_texto: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-600 block mb-1">Dirección Resumida (Copyright):</label>
            <input
              type="text"
              value={form.footer_subdireccion || ''}
              onChange={(e) => updateForm({ footer_subdireccion: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
