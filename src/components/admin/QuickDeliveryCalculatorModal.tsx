'use client';

import { useState, useMemo } from 'react';
import { Copy, Check, MessageCircle } from 'lucide-react';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent, LayoutFooter } from '@astryxdesign/core/Layout';
import { SegmentedControl, SegmentedControlItem } from '@/components/admin/ui';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import {
  getDeliveryTierInfo,
  calculateDistanceKm,
  formatDeliveryQuoteForWhatsApp,
  hasValidGpsCoordinates,
} from '@/lib/delivery';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { useBcvStore } from '@/store/useBcvStore';
import { QuickDeliveryQuoteResult } from './QuickDeliveryQuoteResult';

interface QuickDeliveryCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickDeliveryCalculatorModal({
  isOpen,
  onClose,
}: QuickDeliveryCalculatorModalProps) {
  const storeConfig = useStoreConfigStore((state) => state.config);
  const bcvRate = useBcvStore((state) => state.rateInfo.rate);
  const showToast = useToast();

  const [inputMode, setInputMode] = useState<'gps' | 'km'>('gps');
  const [manualKm, setManualKm] = useState<number>(4.2);
  const [customerLat, setCustomerLat] = useState<string>('');
  const [customerLng, setCustomerLng] = useState<string>('');
  const [isHeavyLoad, setIsHeavyLoad] = useState<boolean>(false);
  const [boxCount, setBoxCount] = useState<number>(0);
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const parsedLat = parseFloat(customerLat);
  const parsedLng = parseFloat(customerLng);
  const hasGps = hasValidGpsCoordinates(parsedLat, parsedLng);
  const needsGpsInput = inputMode === 'gps' && !hasGps;

  const distanceKm = useMemo(() => {
    if (inputMode === 'km') {
      return Math.max(0.5, manualKm || 1.0);
    }
    if (hasGps) {
      const storeLat = Number(storeConfig?.tienda_lat ?? 8.6226);
      const storeLng = Number(storeConfig?.tienda_lng ?? -70.2075);
      return calculateDistanceKm(storeLat, storeLng, parsedLat, parsedLng);
    }
    return 0;
  }, [inputMode, manualKm, hasGps, parsedLat, parsedLng, storeConfig]);

  const quote = useMemo(() => {
    const tierInfo = getDeliveryTierInfo(distanceKm || 1, storeConfig);
    const heavySurcharge = isHeavyLoad
      ? Number(storeConfig?.delivery_recargo_vehiculo_usd ?? 3.5)
      : 0;
    const totalUsd = Number((tierInfo.baseDeliveryUsd + heavySurcharge).toFixed(2));
    const totalVes = Number((totalUsd * bcvRate).toFixed(2));
    const transportType: 'motorizado' | 'vehiculo_carga' = isHeavyLoad
      ? 'vehiculo_carga'
      : 'motorizado';

    return { distanceKm, tierInfo, heavySurcharge, totalUsd, totalVes, transportType };
  }, [distanceKm, storeConfig, isHeavyLoad, bcvRate]);

  const whatsappMessage = useMemo(() => {
    const destinationName =
      inputMode === 'gps'
        ? `Ubicación GPS (${parsedLat.toFixed(6)}, ${parsedLng.toFixed(6)})`
        : `Distancia exacta (~${distanceKm} km)`;

    return formatDeliveryQuoteForWhatsApp({
      distanceKm,
      shippingUsd: quote.totalUsd,
      tierName: quote.tierInfo.tierName,
      transportType: quote.transportType,
      bcvRate,
      zonaOrDireccion: destinationName,
      totalBoxes: boxCount > 0 ? boxCount : undefined,
    });
  }, [inputMode, parsedLat, parsedLng, distanceKm, quote, bcvRate, boxCount]);

  const handleLatChange = (value: string) => {
    const pairMatch = value.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
    if (pairMatch) {
      setCustomerLat(pairMatch[1]);
      setCustomerLng(pairMatch[2]);
      return;
    }
    setCustomerLat(value);
  };

  const handleCopy = () => {
    if (needsGpsInput) return;
    navigator.clipboard.writeText(whatsappMessage);
    setCopied(true);
    showToast({ body: 'Cotización copiada para pegar en WhatsApp.' });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    if (needsGpsInput) return;
    const cleanPhone = customerPhone.replace(/\D/g, '');
    const encoded = encodeURIComponent(whatsappMessage);
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={540}
      purpose="info"
    >
      <Layout
        height="fill"
        header={
          <DialogHeader
            title="Cotizador Rápido de Delivery"
            subtitle="Calcula la tarifa oficial por GPS de Barinas y compártela al cliente"
            onOpenChange={(open) => {
              if (!open) onClose();
            }}
            hasDivider
          />
        }
        content={
          <LayoutContent className="space-y-4 text-xs">
            <div>
              <label className="block font-black text-slate-700 uppercase text-[10px] tracking-wider mb-1.5">
                Método de Ubicación del Destino
              </label>
              <SegmentedControl
                layout="fill"
                label="Método de Ubicación"
                value={inputMode}
                onChange={(val) => setInputMode(val as 'gps' | 'km')}
              >
                <SegmentedControlItem value="gps" label="Coordenadas GPS" />
                <SegmentedControlItem value="km" label="Distancia (Km)" />
              </SegmentedControl>
            </div>

            {inputMode === 'gps' ? (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Latitud Cliente</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ej: 8.6135 o lat, lng"
                    value={customerLat}
                    onChange={(e) => handleLatChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Longitud Cliente</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="Ej: -70.2412"
                    value={customerLng}
                    onChange={(e) => setCustomerLng(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-mono"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Distancia exacta en Kilómetros (Km)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="100"
                    value={manualKm}
                    onChange={(e) => setManualKm(parseFloat(e.target.value) || 1)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-black text-slate-900"
                  />
                  <span className="font-bold text-slate-500 shrink-0">km</span>
                </div>
              </div>
            )}

            <QuickDeliveryQuoteResult
              needsGpsInput={needsGpsInput}
              distanceKm={distanceKm}
              quote={quote}
              isHeavyLoad={isHeavyLoad}
              boxCount={boxCount}
              recargoVehiculoUsd={storeConfig?.delivery_recargo_vehiculo_usd ?? 3.5}
              onSelectTransport={(heavy) => {
                setIsHeavyLoad(heavy);
                if (!heavy) setBoxCount(0);
              }}
              onBoxCountChange={setBoxCount}
            />

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Teléfono del Cliente (Opcional, para abrir chat directo):
              </label>
              <input
                type="tel"
                placeholder="Ej: 04141234567 o 584141234567"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900"
              />
            </div>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
              <Button
                label={copied ? '¡Copiado!' : 'Copiar Cotización'}
                variant="secondary"
                width="100%"
                isDisabled={needsGpsInput}
                icon={
                  copied ? (
                    <Check className="h-4 w-4 text-emerald-600" strokeWidth={1.5} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.5} />
                  )
                }
                onClick={handleCopy}
              />
              <Button
                label="Abrir en WhatsApp"
                variant="primary"
                width="100%"
                isDisabled={needsGpsInput}
                icon={<MessageCircle className="h-4 w-4" strokeWidth={1.5} />}
                onClick={handleOpenWhatsApp}
              />
            </div>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
}
