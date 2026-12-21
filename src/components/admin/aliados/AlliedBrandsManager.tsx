'use client';

import React, { useState } from 'react';
import { Award, Check, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { AlliedBrand } from '@/types';
import { uploadBannerImage } from '@/services/cms.service';

interface AlliedBrandsManagerProps {
  brands: AlliedBrand[];
  onAdd: (brand: Partial<AlliedBrand>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AlliedBrandsManager({ brands, onAdd, onDelete }: AlliedBrandsManagerProps) {
  const [brandName, setBrandName] = useState('');
  const [brandTag, setBrandTag] = useState('Aliado Comercial');
  const [brandUrl, setBrandUrl] = useState('/catalogo');
  const [brandColor, setBrandColor] = useState('#00227B');
  const [brandLogo, setBrandLogo] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    setSaving(true);
    try {
      await onAdd({
        nombre: brandName.trim(),
        categoria_tag: brandTag.trim(),
        url_destino: brandUrl.trim() || '/catalogo',
        color_acento: brandColor,
        logo_url: brandLogo.trim() || null,
        orden: brands.length + 1,
        activo: true,
      });
      setBrandName('');
      setBrandLogo('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs"
      >
        <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
          <Plus className="h-4 w-4 text-catador-blue" strokeWidth={2} /> Agregar Empresa / Marca Aliada
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Nombre (Ej: Empresas Polar)"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            className="rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900"
          />
          <input
            type="text"
            placeholder="Rubro (Ej: Cervecería & Alimentos)"
            value={brandTag}
            onChange={(e) => setBrandTag(e.target.value)}
            className="rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900"
          />
          <input
            type="text"
            placeholder="Enlace (Ej: /buscar?q=Polar)"
            value={brandUrl}
            onChange={(e) => setBrandUrl(e.target.value)}
            className="rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900"
          />
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              className="h-10 w-12 rounded-lg border border-slate-200 cursor-pointer"
            />
            <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 hover:bg-slate-50 cursor-pointer font-bold text-slate-700 truncate">
              {brandLogo ? (
                <>
                  <span>Logo Listo</span>
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2} />
                </>
              ) : (
                <span>Subir Logo</span>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = await uploadBannerImage(file);
                    setBrandLogo(url);
                  }
                }}
              />
            </label>
          </div>
        </div>
        <Button
          type="submit"
          label="Guardar Aliado Comercial"
          variant="primary"
          isLoading={saving}
          icon={<Save className="h-4 w-4" strokeWidth={1.5} />}
        />
      </form>

      {brands.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8">
          <EmptyState
            icon={<Award className="h-8 w-8 text-slate-400" strokeWidth={1.5} />}
            title="Aún no hay empresas aliadas registradas"
            description="Agrega marcas comerciales usando el formulario superior (se muestran en portada al tener 6 o más)."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {brands.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: b.color_acento }}
                >
                  {b.nombre.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-slate-900 truncate">{b.nombre}</h4>
                  <p className="text-[11px] text-slate-500 truncate">
                    {b.categoria_tag} • {b.url_destino}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void onDelete(b.id)}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
