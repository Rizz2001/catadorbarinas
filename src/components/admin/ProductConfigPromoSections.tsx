'use client';

import { EyeOff, Flame, TrendingUp, FileText } from 'lucide-react';
import { Switch } from '@/components/admin/ui';
import { TrendCategoryTab } from '@/types';

interface ProductConfigPromoSectionsProps {
  basePriceUsd: number;
  permitirSinStock: string;
  onPermitirSinStockChange: (val: string) => void;
  ocultoEnWeb: boolean;
  onOcultoEnWebChange: (val: boolean) => void;
  esTendencia: boolean;
  onEsTendenciaChange: (val: boolean) => void;
  categoriaTendencia: TrendCategoryTab;
  onCategoriaTendenciaChange: (val: TrendCategoryTab) => void;
  esOferta: boolean;
  onEsOfertaChange: (val: boolean) => void;
  precioOfertaUsd: string;
  onPrecioOfertaUsdChange: (val: string) => void;
  porcentajeDescuento: string;
  onPorcentajeDescuentoChange: (val: string) => void;
  descripcionCustom: string;
  onDescripcionCustomChange: (val: string) => void;
}

export function ProductConfigPromoSections({
  basePriceUsd,
  permitirSinStock,
  onPermitirSinStockChange,
  ocultoEnWeb,
  onOcultoEnWebChange,
  esTendencia,
  onEsTendenciaChange,
  categoriaTendencia,
  onCategoriaTendenciaChange,
  esOferta,
  onEsOfertaChange,
  precioOfertaUsd,
  onPrecioOfertaUsdChange,
  porcentajeDescuento,
  onPorcentajeDescuentoChange,
  descripcionCustom,
  onDescripcionCustomChange,
}: ProductConfigPromoSectionsProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
          <label className="font-black text-slate-900 block">
            Venta Sin Stock en FoxData
          </label>
          <select
            value={permitirSinStock}
            onChange={(e) => onPermitirSinStockChange(e.target.value)}
            className="w-full rounded-xl border border-amber-300 bg-white p-2 font-bold text-slate-900"
          >
            <option value="false">Desactivado (Estricto: exigir stock en FoxData)</option>
            <option value="true">Activado (Permitir vender sin stock / bajo pedido)</option>
            <option value="global">Regla global de la tienda</option>
          </select>
        </div>

        <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 flex flex-col justify-between">
          <Switch
            label="Ocultar / No Vender en Web"
            description="Quita este artículo de la tienda aunque tenga existencia en FoxData"
            labelIcon={<EyeOff className="h-3.5 w-3.5 text-rose-600" strokeWidth={1.5} />}
            labelPosition="start"
            labelSpacing="spread"
            value={ocultoEnWeb}
            onChange={onOcultoEnWebChange}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2.5">
          <Switch
            label="Incluir en «Tendencias»"
            labelIcon={<TrendingUp className="h-4 w-4 text-catador-blue" strokeWidth={1.5} />}
            labelPosition="start"
            labelSpacing="spread"
            value={esTendencia}
            onChange={onEsTendenciaChange}
          />
          {esTendencia && (
            <select
              value={categoriaTendencia}
              onChange={(e) => onCategoriaTendenciaChange(e.target.value as TrendCategoryTab)}
              className="w-full rounded-lg border border-blue-200 bg-white p-2 text-xs font-bold"
            >
              <option value="mas_vendidos">Pestaña: Más Vendidos</option>
              <option value="ofertas">Pestaña: En Oferta</option>
              <option value="nuevos">Pestaña: Novedades</option>
            </select>
          )}
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2.5">
          <Switch
            label="Incluir en «Ofertas del Día»"
            labelIcon={<Flame className="h-4 w-4 text-catador-amber" strokeWidth={1.5} />}
            labelPosition="start"
            labelSpacing="spread"
            value={esOferta}
            onChange={onEsOfertaChange}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder={`Precio Oferta ($${basePriceUsd})`}
              value={precioOfertaUsd}
              onChange={(e) => onPrecioOfertaUsdChange(e.target.value)}
              className="w-full rounded-lg border border-amber-200 bg-white p-2 text-xs font-bold"
            />
            <input
              type="number"
              step="1"
              min="1"
              max="99"
              placeholder="% Descuento (ej: 15)"
              value={porcentajeDescuento}
              onChange={(e) => onPorcentajeDescuentoChange(e.target.value)}
              className="w-full rounded-lg border border-amber-200 bg-white p-2 text-xs font-bold"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1.5 font-black text-slate-900 mb-1">
          <FileText className="h-4 w-4 text-catador-blue" strokeWidth={1.5} />
          Descripción Comercial del Artículo en la Tienda:
        </label>
        <textarea
          rows={3}
          value={descripcionCustom}
          onChange={(e) => onDescripcionCustomChange(e.target.value)}
          placeholder="Escribe la descripción comercial, notas de cata, presentación o detalles del producto..."
          className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900"
        />
      </div>
    </>
  );
}
