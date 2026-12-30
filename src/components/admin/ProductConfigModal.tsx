'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, Camera, Loader2, Package, Save } from 'lucide-react';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent, LayoutFooter } from '@astryxdesign/core/Layout';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { Product, ProductCmsConfig, SaleMode, TrendCategoryTab } from '@/types';
import { revalidateStorefrontCache, uploadProductWebpImage, upsertProductCmsConfig } from '@/services/cms.service';
import { IMAGE_FALLBACKS } from '@/constants/config';
import { ProductConfigPromoSections } from './ProductConfigPromoSections';

interface ProductConfigModalProps {
  product: Product;
  existingConfig?: ProductCmsConfig;
  onClose: () => void;
  onSaved: (saved: ProductCmsConfig) => void;
  onPhotoUpdated?: () => void;
}

export function ProductConfigModal({
  product,
  existingConfig,
  onClose,
  onSaved,
  onPhotoUpdated,
}: ProductConfigModalProps) {
  const showToast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [modalidadVenta, setModalidadVenta] = useState<SaleMode>(existingConfig?.modalidad_venta || product.saleMode || 'ambos');
  const [unidadesPorCaja, setUnidadesPorCaja] = useState<string>(
    existingConfig?.unidades_por_caja_custom ? String(existingConfig.unidades_por_caja_custom) : ''
  );
  const [precioCajaUsd, setPrecioCajaUsd] = useState<string>(
    existingConfig?.precio_caja_usd_custom ? String(existingConfig.precio_caja_usd_custom) : ''
  );
  const [permitirSinStock, setPermitirSinStock] = useState<string>(
    existingConfig?.permitir_venta_sin_stock === true ? 'true' : existingConfig?.permitir_venta_sin_stock === false ? 'false' : 'global'
  );
  const [ocultoEnWeb, setOcultoEnWeb] = useState<boolean>(Boolean(existingConfig?.oculto_en_web ?? product.hiddenFromStore));
  const [descripcionCustom, setDescripcionCustom] = useState<string>(existingConfig?.descripcion_custom || product.description || '');
  const [esTendencia, setEsTendencia] = useState<boolean>(Boolean(existingConfig?.es_tendencia ?? product.isWeeklyTrend));
  const [categoriaTendencia, setCategoriaTendencia] = useState<TrendCategoryTab>(existingConfig?.categoria_tendencia || product.trendTab || 'mas_vendidos');
  const [esOferta, setEsOferta] = useState<boolean>(Boolean(existingConfig?.es_oferta_destacada ?? product.isDealOfTheDay));
  const [precioOfertaUsd, setPrecioOfertaUsd] = useState<string>(existingConfig?.precio_oferta_usd ? String(existingConfig.precio_oferta_usd) : '');
  const [porcentajeDescuento, setPorcentajeDescuento] = useState<string>(existingConfig?.porcentaje_descuento_custom ? String(existingConfig.porcentaje_descuento_custom) : '');
  const [previewPhoto, setPreviewPhoto] = useState<string>(product.images?.[0] || IMAGE_FALLBACKS.product);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const savedImg = await uploadProductWebpImage(file, product.id, product.name);
      setPreviewPhoto(`${savedImg.imagen_url}?v=${Date.now()}`);
      await revalidateStorefrontCache();
      onPhotoUpdated?.();
      showToast({ body: `Fotografía actualizada para ${product.name}` });
    } catch (err) {
      showToast({ body: err instanceof Error ? err.message : 'Error subiendo fotografía.', type: 'error' });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedDiscount = parseInt(porcentajeDescuento, 10);
      const parsedUnitsBox = parseInt(unidadesPorCaja, 10);
      const parsedBoxPrice = parseFloat(precioCajaUsd);
      const result = await upsertProductCmsConfig({
        cod_articulo: product.id,
        nombre_referencia: product.name,
        modalidad_venta: modalidadVenta,
        unidades_por_caja_custom: Number.isFinite(parsedUnitsBox) && parsedUnitsBox > 1 ? parsedUnitsBox : null,
        precio_caja_usd_custom: Number.isFinite(parsedBoxPrice) && parsedBoxPrice > 0 ? parsedBoxPrice : null,
        permitir_venta_sin_stock: permitirSinStock === 'true' ? true : permitirSinStock === 'false' ? false : null,
        oculto_en_web: ocultoEnWeb,
        descripcion_custom: descripcionCustom.trim() || null,
        es_tendencia: esTendencia,
        categoria_tendencia: categoriaTendencia,
        es_oferta_destacada: esOferta,
        precio_oferta_usd: precioOfertaUsd ? parseFloat(precioOfertaUsd) : null,
        porcentaje_descuento_custom: parsedDiscount > 0 && parsedDiscount < 100 ? parsedDiscount : null,
      });
      await revalidateStorefrontCache();
      showToast({ body: `Configuración guardada para ${product.name}` });
      onSaved(result);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog isOpen onOpenChange={(open) => { if (!open && !saving) onClose(); }} width={680} purpose="form">
      <Layout
        height="fill"
        header={<DialogHeader title={product.name} subtitle={`SKU: ${product.sku} • Stock Real: ${product.stockQuantity} und`} onOpenChange={(open) => { if (!open && !saving) onClose(); }} hasDivider />}
        content={
          <LayoutContent>
            <form id="product-config-form" onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-14 shrink-0 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                    <Image src={previewPhoto} alt={product.name} fill sizes="56px" className="object-contain p-1" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-black text-slate-900 truncate">Fotografía del producto</p>
                    <p className="text-[11px] text-slate-500">Se guarda optimizada para la tienda.</p>
                  </div>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-catador-blue text-white px-3 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {uploadingPhoto ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                  <span>{uploadingPhoto ? 'Subiendo...' : 'Cambiar Foto'}</span>
                </button>
              </div>

              {(product.zeroPriceIssue || product.priceUsd <= 0) && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 font-semibold">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" strokeWidth={1.8} />
                  <div>
                    <p className="font-black">Inconsistencia de precio detectada en FoxData (Lista 5)</p>
                    <p className="text-[11px] text-rose-800 mt-0.5">
                      {product.zeroPriceIssue === 'both' || product.priceUsd <= 0
                        ? 'La presentación por Unidad llegó en $0 (sin precio vendible en Bodegón).'
                        : 'El artículo está marcado para Caja pero llegó sin precio de caja en Lista 5.'}{' '}
                      Puedes definir un precio de caja manual abajo, cambiar la modalidad o ocultarlo en la web.
                    </p>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-black text-slate-900 flex items-center gap-1.5 uppercase">
                    <Package className="h-4 w-4 text-catador-blue" strokeWidth={1.5} />
                    Venta por Unidad o por Caja
                  </h4>
                  {(precioCajaUsd || unidadesPorCaja) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPrecioCajaUsd('');
                        setUnidadesPorCaja('');
                      }}
                      className="text-[11px] font-extrabold text-catador-blue hover:underline cursor-pointer"
                    >
                      Usar precio y unidades reales de FoxData
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Permitir Vender:</label>
                    <select value={modalidadVenta} onChange={(e) => setModalidadVenta(e.target.value as SaleMode)} className="w-full rounded-xl border border-slate-200 bg-white p-2.5 font-bold text-slate-900">
                      <option value="ambos">Unidad y Caja (Ambos)</option>
                      <option value="solo_unidad">Solo por Unidad</option>
                      <option value="solo_caja">Solo por Caja Cerrada</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Unidades por Caja (Opcional):</label>
                    <input
                      type="number"
                      min="2"
                      value={unidadesPorCaja}
                      onChange={(e) => setUnidadesPorCaja(e.target.value)}
                      placeholder={`FoxData: ${product.unitsPerBox || 12} und`}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Precio Caja Manual $ (Opcional):</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={precioCajaUsd}
                      onChange={(e) => setPrecioCajaUsd(e.target.value)}
                      placeholder={product.boxPriceUsd ? `FoxData: $${product.boxPriceUsd.toFixed(2)}` : 'Sin precio en FoxData'}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  Deja vacíos &ldquo;Unidades&rdquo; y &ldquo;Precio Caja Manual&rdquo; para sincronizar automáticamente con los precios en vivo de FoxData (Lista 5).
                </p>
              </div>

              <ProductConfigPromoSections
                basePriceUsd={product.priceUsd}
                permitirSinStock={permitirSinStock}
                onPermitirSinStockChange={setPermitirSinStock}
                ocultoEnWeb={ocultoEnWeb}
                onOcultoEnWebChange={setOcultoEnWeb}
                esTendencia={esTendencia}
                onEsTendenciaChange={setEsTendencia}
                categoriaTendencia={categoriaTendencia}
                onCategoriaTendenciaChange={setCategoriaTendencia}
                esOferta={esOferta}
                onEsOfertaChange={setEsOferta}
                precioOfertaUsd={precioOfertaUsd}
                onPrecioOfertaUsdChange={setPrecioOfertaUsd}
                porcentajeDescuento={porcentajeDescuento}
                onPorcentajeDescuentoChange={setPorcentajeDescuento}
                descripcionCustom={descripcionCustom}
                onDescripcionCustomChange={setDescripcionCustom}
              />
            </form>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <div className="flex items-center justify-end gap-2 w-full">
              <Button label="Cancelar" variant="secondary" isDisabled={saving} onClick={onClose} />
              <Button type="submit" form="product-config-form" label="Guardar Configuración" variant="primary" icon={<Save className="h-4 w-4" strokeWidth={1.5} />} isLoading={saving} />
            </div>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}
