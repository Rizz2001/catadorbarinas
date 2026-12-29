'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Bike, Building2, CreditCard, Save, Sliders } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { StoreConfig } from '@/types';
import { useStoreConfigStore, DEFAULT_STORE_CONFIG } from '@/store/useStoreConfigStore';
import { AdminPageHeader, Tab, TabList } from '@/components/admin/ui';
import {
  ConfigIdentidadSection,
  ConfigDeliverySection,
  ConfigBancariaSection,
  ConfigBcvSection,
  ConfigCatalogoSection,
  ConfigWebPurchasesCard,
  ConfigSaveStickyBar,
} from '@/components/admin/config';

type ConfigTab = 'negocio' | 'finanzas' | 'delivery' | 'catalogo';

export default function AdminConfiguracionPage() {
  const { config, fetchConfig, updateConfig, isLoading } = useStoreConfigStore();
  const showToast = useToast();
  const [activeTab, setActiveTab] = useState<ConfigTab>('negocio');
  const [form, setForm] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [savedSnapshot, setSavedSnapshot] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [saving, setSaving] = useState(false);
  const [togglingWebPurchases, setTogglingWebPurchases] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    void fetchConfig(true);
    void import('@/store/useBcvStore').then(({ useBcvStore }) =>
      useBcvStore.getState().fetchRate(true)
    );
  }, [fetchConfig]);

  useEffect(() => {
    if (!config) return;
    const timer = setTimeout(() => {
      setForm(config);
      setSavedSnapshot(config);
    }, 0);
    return () => clearTimeout(timer);
  }, [config]);

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(savedSnapshot),
    [form, savedSnapshot]
  );

  const handleChange = (patch: Partial<StoreConfig>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleDiscard = () => {
    setForm(savedSnapshot);
    setErrorMsg(null);
  };

  const handleQuickSaveLogo = async () => {
    await updateConfig({
      logo_url: form.logo_url,
      logo_alto_px: form.logo_alto_px,
      logo_ancho_px: form.logo_ancho_px,
    });
  };

  const handleToggleWebPurchases = async (nextActive: boolean) => {
    setErrorMsg(null);
    setTogglingWebPurchases(true);
    try {
      await updateConfig({ compras_web_activas: nextActive });
      setForm((prev) => ({ ...prev, compras_web_activas: nextActive }));
      setSavedSnapshot((prev) => ({ ...prev, compras_web_activas: nextActive }));
      showToast({
        body: nextActive
          ? 'Compras en la web activadas correctamente.'
          : 'Compras en la web pausadas para todos los clientes.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error actualizando estado de compras web';
      setErrorMsg(msg);
      showToast({ body: msg, type: 'error' });
    } finally {
      setTogglingWebPurchases(false);
    }
  };

  const handleQuickSaveBcv = async (useManual: boolean, manualRate: number | null) => {
    setErrorMsg(null);
    try {
      const patch: Partial<StoreConfig> = {
        bcv_usar_manual: useManual,
        ...(manualRate !== null && manualRate > 0 ? { bcv_tasa_manual: manualRate } : {}),
      };
      await updateConfig(patch);
      setForm((prev) => ({ ...prev, ...patch }));
      setSavedSnapshot((prev) => ({ ...prev, ...patch }));
      showToast({
        body: useManual
          ? `Tasa manual Bs. ${(manualRate ?? 0).toFixed(2)} aplicada al instante.`
          : 'Modo automático DolarApi activado y sincronizado.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error actualizando tasa BCV';
      setErrorMsg(msg);
      showToast({ body: msg, type: 'error' });
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    try {
      setSaving(true);
      await updateConfig(form);
      setSavedSnapshot(form);
      showToast({ body: 'Configuración guardada y sincronizada en la tienda.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error guardando configuración';
      setErrorMsg(msg);
      showToast({ body: msg, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="p-4 sm:p-6 pb-28 space-y-5 max-w-5xl min-w-0">
      <AdminPageHeader
        section="Configuración"
        title="Configuración del Negocio"
        description="Identidad de la tienda, tasa BCV, cuentas de pago, tarifas GPS y reglas del catálogo."
        showBcvPill
        actions={
          <Button
            type="button"
            label={saving ? 'Guardando...' : 'Guardar cambios'}
            variant="primary"
            size="md"
            icon={<Save className="h-4 w-4" strokeWidth={1.75} />}
            isLoading={saving}
            onClick={() => void handleSubmit()}
          />
        }
      />

      {errorMsg && (
        <Banner
          status="error"
          title="No se pudo guardar la configuración"
          description={errorMsg}
          isDismissable
          onDismiss={() => setErrorMsg(null)}
        />
      )}

      {!(isLoading && !form.id) && (
        <ConfigWebPurchasesCard
          form={form}
          toggling={togglingWebPurchases}
          onToggleActive={handleToggleWebPurchases}
          onMessageChange={(msg) => handleChange({ compras_pausadas_mensaje: msg })}
        />
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 px-2 sm:px-4 pt-1.5 overflow-x-auto scrollbar-none no-scrollbar">
        <TabList
          value={activeTab}
          onChange={(val) => setActiveTab(val as ConfigTab)}
          overflow="scroll"
          hasDivider={false}
          className="px-1"
        >
          <Tab value="negocio" label="Negocio e Identidad" icon={<Building2 className="h-4 w-4" strokeWidth={1.75} />} />
          <Tab value="finanzas" label="BCV y Pagos" icon={<CreditCard className="h-4 w-4" strokeWidth={1.75} />} />
          <Tab value="delivery" label="Delivery GPS" icon={<Bike className="h-4 w-4" strokeWidth={1.75} />} />
          <Tab value="catalogo" label="Catálogo" icon={<Sliders className="h-4 w-4" strokeWidth={1.75} />} />
        </TabList>
      </div>

      {isLoading && !form.id ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-48 rounded-2xl bg-white border border-slate-200/80 p-5 space-y-3">
            <div className="h-4 w-44 rounded bg-slate-200" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="h-10 rounded-lg bg-slate-100" />
              <div className="h-10 rounded-lg bg-slate-100" />
              <div className="h-10 rounded-lg bg-slate-100" />
              <div className="h-10 rounded-lg bg-slate-100" />
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {activeTab === 'negocio' && (
            <ConfigIdentidadSection
              form={form}
              onChange={handleChange}
              onQuickSave={handleQuickSaveLogo}
            />
          )}
          {activeTab === 'finanzas' && (
            <div className="space-y-5">
              <ConfigBcvSection
                form={form}
                onChange={handleChange}
                onQuickSaveBcv={handleQuickSaveBcv}
              />
              <ConfigBancariaSection form={form} onChange={handleChange} />
            </div>
          )}
          {activeTab === 'delivery' && (
            <ConfigDeliverySection form={form} onChange={handleChange} />
          )}
          {activeTab === 'catalogo' && (
            <ConfigCatalogoSection form={form} onChange={handleChange} />
          )}
        </form>
      )}

      <ConfigSaveStickyBar
        visible={isDirty}
        saving={saving}
        onDiscard={handleDiscard}
        onSave={() => void handleSubmit()}
      />
    </main>
  );
}
