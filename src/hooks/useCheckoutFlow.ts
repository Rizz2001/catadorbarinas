'use client';

import { useEffect, useMemo, useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { useBcvStore } from '@/store/useBcvStore';
import { useStoreConfigStore } from '@/store/useStoreConfigStore';
import { useDeliveryStore } from '@/store/useDeliveryStore';
import { useCartTotals } from '@/hooks/useCartTotals';
import { useStoreSchedule } from '@/hooks/useStoreSchedule';
import { convertUsdToVes } from '@/lib/currency';
import { calculateSmartDeliveryQuote, hasValidGpsCoordinates } from '@/lib/delivery';
import { hasValidPrice } from '@/lib/inventory';
import { supabase } from '@/lib/supabase';
import { resendConfirmationEmailAction } from '@/actions/auth.actions';
import type {
  CheckoutWizardStep,
  DeliveryDataState,
  PaymentDataState,
} from '@/components/checkout';
import type { PedidoConDetalles } from '@/types';

export function useCheckoutFlow() {
  const { items, clearCart, reconcileProducts } = useCartStore();
  const bcvRate = useBcvStore((state) => state.rateInfo.rate);
  const storeConfig = useStoreConfigStore((state) => state.config);
  const baseTotals = useCartTotals();
  const schedule = useStoreSchedule();

  const [userId, setUserId] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [currentStep, setCurrentStep] = useState<CheckoutWizardStep>(1);
  const [createdOrder, setCreatedOrder] = useState<PedidoConDetalles | null>(null);
  const [isEmailConfirmed, setIsEmailConfirmed] = useState<boolean>(true);
  const [checkoutResending, setCheckoutResending] = useState<boolean>(false);
  const [checkoutResendMsg, setCheckoutResendMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [deliveryData, setDeliveryData] = useState<DeliveryDataState>(() => {
    const saved = useDeliveryStore.getState();
    const hasSavedGps = hasValidGpsCoordinates(saved.latitud, saved.longitud);
    return {
      nombre: '',
      cedula: '',
      telefono: '',
      email: '',
      tipoEntrega: saved.deliveryType || 'delivery',
      direccion: hasSavedGps
        ? `Ubicación GPS (${saved.latitud!.toFixed(6)}, ${saved.longitud!.toFixed(6)})`
        : '',
      zonaBarinas: '',
      notas: '',
      latitud: hasSavedGps ? saved.latitud : null,
      longitud: hasSavedGps ? saved.longitud : null,
    };
  });

  const [paymentData, setPaymentData] = useState<PaymentDataState>({
    metodoPago: 'pago_movil',
    bancoOrigen: '',
    telefonoOrigen: '',
    referencia: '',
    billetePagoUsd: 50,
    vueltoCalculadoUsd: 0,
  });

  useEffect(() => {
    let active = true;
    void useBcvStore.getState().fetchRate(true);
    void useStoreConfigStore.getState().fetchConfig(true);
    async function loadAuthAndReconcileCart() {
      const currentItems = useCartStore.getState().items;
      if (currentItems.length > 0) {
        fetch('/api/cart/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: currentItems.map((i) => ({
              id: i.product.id,
              codGrupo: i.product.codGrupo,
            })),
          }),
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (active && Array.isArray(data?.products)) {
              reconcileProducts(data.products);
            }
          })
          .catch(() => {});
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (user) {
        setUserId(user.id);
        const { data: perfil } = await supabase
          .from('perfiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (!active) return;
        setIsEmailConfirmed(Boolean(perfil?.rol === 'admin' || perfil?.correo_confirmado === true));

        const deliveryStore = useDeliveryStore.getState();
        const profileHasGps = hasValidGpsCoordinates(perfil?.latitud, perfil?.longitud);

        deliveryStore.hydrateFromProfile({
          userId: user.id,
          direccion: profileHasGps ? `Ubicación GPS (${perfil.latitud}, ${perfil.longitud})` : null,
          latitud: profileHasGps ? (perfil!.latitud as number) : null,
          longitud: profileHasGps ? (perfil!.longitud as number) : null,
        });
        const updatedStore = useDeliveryStore.getState();
        const storeHasGps = hasValidGpsCoordinates(updatedStore.latitud, updatedStore.longitud);

        setDeliveryData((prev) => {
          const prevHasGps = hasValidGpsCoordinates(prev.latitud, prev.longitud);
          const resolvedLat = prevHasGps
            ? prev.latitud
            : storeHasGps
            ? updatedStore.latitud
            : profileHasGps
            ? (perfil!.latitud as number)
            : null;
          const resolvedLng = prevHasGps
            ? prev.longitud
            : storeHasGps
            ? updatedStore.longitud
            : profileHasGps
            ? (perfil!.longitud as number)
            : null;

          return {
            ...prev,
            nombre: perfil?.nombre || prev.nombre,
            cedula: perfil?.cedula || prev.cedula,
            telefono: perfil?.telefono || prev.telefono,
            email: user.email || prev.email,
            latitud: resolvedLat,
            longitud: resolvedLng,
            direccion:
              resolvedLat && resolvedLng
                ? `Ubicación GPS (${resolvedLat.toFixed(6)}, ${resolvedLng.toFixed(6)})`
                : '',
            zonaBarinas: '',
          };
        });
      }
      setAuthChecking(false);
    }

    void loadAuthAndReconcileCart();
    return () => {
      active = false;
    };
  }, [reconcileProducts]);

  const deliveryQuote = useMemo(
    () =>
      calculateSmartDeliveryQuote({
        items,
        subtotalUsd: baseTotals.subtotalUsd,
        deliveryType: deliveryData.tipoEntrega,
        userLat: deliveryData.latitud,
        userLng: deliveryData.longitud,
        storeConfig,
      }),
    [items, baseTotals.subtotalUsd, deliveryData.tipoEntrega, deliveryData.latitud, deliveryData.longitud, storeConfig]
  );

  const shippingUsd = deliveryQuote.shippingUsd;
  const finalTotalUsd = Number((baseTotals.subtotalUsd + shippingUsd).toFixed(2));
  const finalTotalVes = convertUsdToVes(finalTotalUsd, bcvRate);

  const handleDeliveryChange = (updated: Partial<DeliveryDataState>) => {
    const store = useDeliveryStore.getState();
    if (updated.tipoEntrega) store.setDeliveryType(updated.tipoEntrega);
    if (updated.latitud === null || updated.longitud === null) {
      store.clearGpsLocation();
      store.setManualAddress('');
    } else if (typeof updated.latitud === 'number' && typeof updated.longitud === 'number') {
      store.setGpsLocation(updated.latitud, updated.longitud, updated.direccion);
    }
    setDeliveryData((prev) => ({ ...prev, ...updated }));
  };

  const handleNextFromStep1 = () => {
    setErrorMessage(null);
    if (!schedule.isOpen) return setErrorMessage(schedule.closedMessage);
    if (items.length === 0) {
      return setErrorMessage('Tu carrito está vacío.');
    }
    const invalidPriceItem = items.find(
      (it) => !hasValidPrice(it.product, it.purchaseMode || 'unidad')
    );
    if (invalidPriceItem) {
      return setErrorMessage(
        `El producto "${invalidPriceItem.product.name}" no tiene un precio válido disponible. Retíralo del carrito para continuar.`
      );
    }
    if (!deliveryData.nombre.trim() || !deliveryData.cedula.trim() || !deliveryData.telefono.trim()) {
      return setErrorMessage('Por favor completa tus datos obligatorios: Nombre, Cédula y Teléfono.');
    }
    if (
      deliveryData.tipoEntrega === 'delivery' &&
      !hasValidGpsCoordinates(deliveryData.latitud, deliveryData.longitud)
    ) {
      return setErrorMessage(
        'Para envíos por delivery debes compartir tu ubicación exacta mediante GPS (o seleccionar Retiro en Sede).'
      );
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextFromStep2 = () => {
    setErrorMessage(null);
    if (paymentData.metodoPago === 'pago_movil' && (!paymentData.bancoOrigen.trim() || !paymentData.referencia.trim())) {
      return setErrorMessage('Por favor ingresa el Banco Emisor y los últimos dígitos de referencia del Pago Móvil.');
    }
    if (
      paymentData.metodoPago === 'transferencia_bancaria' &&
      (!paymentData.bancoOrigen.trim() || !paymentData.referencia.trim())
    ) {
      return setErrorMessage('Por favor ingresa el Banco Emisor y los dígitos de referencia del comprobante de transferencia.');
    }
    if (paymentData.metodoPago === 'zelle' && (!paymentData.bancoOrigen.trim() || !paymentData.referencia.trim())) {
      return setErrorMessage('Por favor ingresa el titular de la cuenta y la referencia de confirmación Zelle.');
    }
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResendCheckoutEmail = async () => {
    if (!deliveryData.email) return;
    setCheckoutResending(true);
    setCheckoutResendMsg(null);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
      const res = await resendConfirmationEmailAction(deliveryData.email, origin);
      setCheckoutResendMsg(
        res.success ? res.message || 'Enlace reenviado.' : res.error || 'Error al reenviar.'
      );
    } catch {
      setCheckoutResendMsg('Error de conexión.');
    } finally {
      setCheckoutResending(false);
    }
  };

  const handleProcessOrder = async () => {
    setErrorMessage(null);
    if (!schedule.isOpen) return setErrorMessage(schedule.closedMessage);
    if (items.length === 0) return setErrorMessage('Tu carrito está vacío.');
    const invalidPriceItem = items.find(
      (it) => !hasValidPrice(it.product, it.purchaseMode || 'unidad')
    );
    if (invalidPriceItem) {
      return setErrorMessage(
        `El producto "${invalidPriceItem.product.name}" tiene precio $0 o no disponible. Retíralo para continuar.`
      );
    }
    if (!userId) return setErrorMessage('Debes registrarte o iniciar sesión para poder procesar tu compra.');
    if (!isEmailConfirmed) {
      return setErrorMessage(
        'Debes confirmar tu correo electrónico antes de realizar tu pedido. Revisa tu bandeja de entrada o haz clic en reenviar enlace.'
      );
    }

    setIsSubmitting(true);
    try {
      let comprobantePath: string | null = null;
      if (paymentData.comprobanteFile) {
        const file = paymentData.comprobanteFile;
        const safeExt = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'jpg';
        const storagePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(storagePath, file, { cacheControl: '3600', upsert: false });
        if (uploadError || !uploadData?.path) {
          throw new Error(`No se pudo subir el comprobante de pago: ${uploadError?.message || 'intenta de nuevo'}`);
        }
        comprobantePath = uploadData.path;
      }

      const gpsNote =
        deliveryData.latitud && deliveryData.longitud
          ? ` | GPS: https://maps.google.com/?q=${deliveryData.latitud},${deliveryData.longitud}`
          : '';

      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clienteNombre: deliveryData.nombre,
          clienteTelefono: deliveryData.telefono,
          clienteCedula: deliveryData.cedula,
          clienteEmail: deliveryData.email,
          tipoEntrega: deliveryData.tipoEntrega,
          direccionEntrega:
            deliveryData.tipoEntrega === 'delivery' &&
            hasValidGpsCoordinates(deliveryData.latitud, deliveryData.longitud)
              ? `Ubicación GPS (${deliveryData.latitud!.toFixed(6)}, ${deliveryData.longitud!.toFixed(6)})`
              : '',
          zonaBarinas: null,
          notas: `${deliveryData.notas || ''}${gpsNote}`.trim(),
          latitudEntrega: deliveryData.latitud ?? null,
          longitudEntrega: deliveryData.longitud ?? null,
          items: items.map((it) => ({
            codArticuloFoxdata: it.product.id,
            codGrupo: it.product.codGrupo,
            cantidad: it.quantity,
            modalidadCompra: it.purchaseMode || 'unidad',
          })),
          pago: {
            metodoPago: paymentData.metodoPago,
            bancoOrigen: paymentData.bancoOrigen,
            telefonoOrigen: paymentData.telefonoOrigen || deliveryData.telefono,
            referencia: paymentData.referencia,
            comprobantePath,
            billetePagoUsd: paymentData.metodoPago === 'efectivo_usd' ? paymentData.billetePagoUsd : null,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar el pedido en el servidor');
      if (!data.success || !data.order) throw new Error('Respuesta inesperada al crear el pedido');

      if (
        deliveryData.tipoEntrega === 'delivery' &&
        hasValidGpsCoordinates(deliveryData.latitud, deliveryData.longitud)
      ) {
        const gpsLabel = `Ubicación GPS (${deliveryData.latitud!.toFixed(6)}, ${deliveryData.longitud!.toFixed(6)})`;
        useDeliveryStore.getState().applyProfileSavedLocation({
          userId,
          direccion: gpsLabel,
          latitud: deliveryData.latitud ?? null,
          longitud: deliveryData.longitud ?? null,
        });
        void supabase
          .from('perfiles')
          .update({
            direccion: gpsLabel,
            latitud: deliveryData.latitud ?? null,
            longitud: deliveryData.longitud ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId);
      }

      setCreatedOrder(data.order as PedidoConDetalles);
      setCurrentStep(4);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Ocurrió un error al procesar el pedido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    items,
    bcvRate,
    storeConfig,
    baseTotals,
    schedule,
    userId,
    authChecking,
    currentStep,
    setCurrentStep,
    createdOrder,
    isEmailConfirmed,
    checkoutResending,
    checkoutResendMsg,
    deliveryData,
    handleDeliveryChange,
    paymentData,
    setPaymentData,
    deliveryQuote,
    shippingUsd,
    finalTotalUsd,
    finalTotalVes,
    isSubmitting,
    errorMessage,
    setErrorMessage,
    handleNextFromStep1,
    handleNextFromStep2,
    handleResendCheckoutEmail,
    handleProcessOrder,
  };
}
