'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { LayoutTemplate, Loader2, ShoppingBag, Tag, Wine } from 'lucide-react';
import { Tab, TabList } from '@/components/admin/ui';
import { useToast } from '@astryxdesign/core/Toast';
import { Banner } from '@/types';
import { getBanners, revalidateStorefrontCache, upsertBanner } from '@/services/cms.service';
import { BannerPreview } from '../BannerPreview';
import { PromoCardPreview } from '../PromoCardPreview';
import { BannerEditorForm } from './BannerEditorForm';
import { DeviceSimulator } from './DeviceSimulator';
import { SortablePromoOrderBar, type PromoSlotKey } from './SortablePromoOrderBar';
import { DEFAULT_BANNER_SLOTS, PROMO_SLOTS, type BannerSlot } from './banner-defaults';

export function BannersHeroManager() {
  const showToast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [activeSlot, setActiveSlot] = useState<BannerSlot>('hero');
  const [banners, setBanners] = useState<Record<BannerSlot, Partial<Banner>>>(DEFAULT_BANNER_SLOTS);

  useEffect(() => {
    let active = true;
    getBanners()
      .then((list) => {
        if (!active) return;
        setBanners((prev) => {
          const next = { ...prev };
          list.forEach((b) => {
            const slot = (
              b.tipo === 'promocion_grid' ? 'promo_1' : b.tipo === 'secundario' ? 'promo_2' : b.tipo
            ) as BannerSlot;
            if (next[slot]) next[slot] = b;
          });
          return next;
        });
      })
      .catch((err) => console.error('Error cargando banners:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentBanner = banners[activeSlot];
  const promoOrderItems = useMemo(
    () =>
      PROMO_SLOTS.map((slot, idx) => ({
        slot,
        title: banners[slot]?.titulo || `Promo ${idx + 1}`,
        orden: (banners[slot]?.orden ?? 0) > 0 ? Number(banners[slot]?.orden) : idx + 1,
      })).sort((a, b) => a.orden - b.orden),
    [banners]
  );

  const handlePromoReorder = async (orderedSlots: PromoSlotKey[]) => {
    setBanners((prev) => {
      const next = { ...prev };
      orderedSlots.forEach((slot, idx) => {
        next[slot] = { ...next[slot], orden: idx + 1 };
      });
      return next;
    });
    setSavingOrder(true);
    try {
      const updatedList = await Promise.all(
        orderedSlots.map((slot, idx) => upsertBanner({ ...banners[slot], tipo: slot, orden: idx + 1 }))
      );
      setBanners((prev) => {
        const next = { ...prev };
        orderedSlots.forEach((slot, idx) => {
          if (updatedList[idx]) next[slot] = updatedList[idx];
        });
        return next;
      });
      await revalidateStorefrontCache();
      showToast({ body: 'Orden de promociones actualizado en la portada.' });
    } catch (err) {
      showToast({
        body: 'Error actualizando orden: ' + (err instanceof Error ? err.message : 'Intenta nuevamente'),
        type: 'error',
      });
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await upsertBanner({ ...currentBanner, tipo: activeSlot });
      setBanners((prev) => ({ ...prev, [activeSlot]: updated }));
      await revalidateStorefrontCache();
      showToast({ body: `Banner "${activeSlot.toUpperCase()}" guardado en la tienda.` });
    } catch (err) {
      showToast({
        body: 'Error guardando banner: ' + (err instanceof Error ? err.message : 'Intenta nuevamente'),
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[30vh] gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-catador-blue" strokeWidth={1.5} />
        <span className="text-xs font-bold text-slate-500">Cargando Banners y Promociones...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 px-2 sm:px-4 pt-1.5 overflow-x-auto scrollbar-none no-scrollbar">
        <TabList value={activeSlot} onChange={(val) => setActiveSlot(val as BannerSlot)} overflow="scroll" hasDivider={false}>
          <Tab value="hero" label="Banner Principal (Hero)" icon={<LayoutTemplate className="h-3.5 w-3.5" strokeWidth={1.5} />} />
          <Tab value="promo_1" label="Colección 1: Whiskies" icon={<Wine className="h-3.5 w-3.5" strokeWidth={1.5} />} />
          <Tab value="promo_2" label="Colección 2: Cervezas" icon={<Tag className="h-3.5 w-3.5" strokeWidth={1.5} />} />
          <Tab value="promo_3" label="Colección 3: Víveres" icon={<ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />} />
        </TabList>
      </div>

      {activeSlot !== 'hero' && (
        <SortablePromoOrderBar
          items={promoOrderItems}
          activeSlot={activeSlot}
          isSavingOrder={savingOrder}
          onSelectSlot={(slot) => setActiveSlot(slot)}
          onReorder={handlePromoReorder}
        />
      )}

      <DeviceSimulator title={`Vista Previa en Vivo (${activeSlot === 'hero' ? 'Banner Principal' : activeSlot.toUpperCase()})`}>
        {(mode) =>
          activeSlot === 'hero' ? (
            <BannerPreview banner={currentBanner} previewMode={mode} />
          ) : (
            <PromoCardPreview banner={currentBanner} previewMode={mode} />
          )
        }
      </DeviceSimulator>

      <BannerEditorForm
        activeSlot={activeSlot}
        currentBanner={currentBanner}
        saving={saving}
        onUpdate={(patch) => setBanners((prev) => ({ ...prev, [activeSlot]: { ...prev[activeSlot], ...patch } }))}
        onSubmit={handleSave}
      />
    </div>
  );
}
