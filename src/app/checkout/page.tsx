'use client';

import Link from 'next/link';
import { ShoppingBag, ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { formatUsd, formatVes } from '@/lib/currency';
import { useCheckoutFlow } from '@/hooks/useCheckoutFlow';
import {
  CheckoutDeliveryForm,
  CheckoutPaymentForm,
  CheckoutWizardStepper,
  CheckoutStepSummary,
  CheckoutStepLiveChat,
  CheckoutAuthGate,
  StoreClosedBanner,
} from '@/components/checkout';

export default function CheckoutPage() {
  const {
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
  } = useCheckoutFlow();

  if (items.length === 0 && !createdOrder) {
    return (
      <main className="container mx-auto px-4 py-16 text-center max-w-md space-y-4">
        <div className="h-16 w-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-black text-slate-900">Tu carrito está vacío</h1>
        <p className="text-xs text-slate-500">
          Agrega productos desde nuestro catálogo para proceder con tu orden.
        </p>
        <Link
          href="/catalogo"
          className="inline-flex items-center gap-2 rounded-xl bg-catador-blue px-5 py-2.5 text-xs font-bold text-white hover:bg-catador-blue-light transition-colors"
        >
          Explorar Catálogo
        </Link>
      </main>
    );
  }

  if (!authChecking && !userId) {
    return (
      <CheckoutAuthGate
        itemCount={baseTotals.itemCount}
        subtotalUsd={baseTotals.subtotalUsd}
        subtotalVes={baseTotals.subtotalVes}
      />
    );
  }

  return (
    <main className="container mx-auto px-3 sm:px-4 py-4 md:py-8 pb-24 md:pb-8 space-y-4 sm:space-y-5 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
          {currentStep === 4 ? 'Sala de Atención en Vivo' : 'Finalizar Compra'}
        </h1>
        {currentStep < 4 && (
          <Link
            href="/carrito"
            className="inline-flex items-center gap-1 text-xs font-semibold text-catador-blue hover:underline shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al carrito
          </Link>
        )}
      </div>

      <CheckoutWizardStepper
        currentStep={currentStep}
        orderCreated={Boolean(createdOrder)}
        onSelectStep={(step) => {
          setErrorMessage(null);
          setCurrentStep(step);
        }}
      />

      {currentStep < 4 && <StoreClosedBanner schedule={schedule} />}

      {errorMessage && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-xs font-semibold text-red-700 animate-in fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {currentStep === 1 && (
        <section className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
            <h2 className="text-sm font-black text-slate-900">1. Datos y Ubicación</h2>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              Subtotal: <strong className="text-slate-900">{formatUsd(baseTotals.subtotalUsd)}</strong>
            </span>
          </div>

          <CheckoutDeliveryForm
            deliveryData={deliveryData}
            onChange={handleDeliveryChange}
            deliveryQuote={deliveryQuote}
            bcvRate={bcvRate}
            storeAddress={storeConfig?.direccion_fisica}
          />

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={!schedule.isOpen}
              onClick={handleNextFromStep1}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-catador-blue hover:bg-catador-blue-dark disabled:bg-slate-300 disabled:cursor-not-allowed px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-all cursor-pointer"
            >
              <span>
                {schedule.isOpen
                  ? 'Continuar al Pago'
                  : schedule.purchasesDisabledByAdmin
                  ? 'Compras web pausadas temporalmente'
                  : 'Fuera de horario (8:00 AM – 8:40 PM)'}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </section>
      )}

      {currentStep === 2 && (
        <section className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
            <h2 className="text-sm font-black text-slate-900">Método de Pago</h2>
            <span className="text-xs font-bold text-catador-blue tabular-nums">
              {formatUsd(finalTotalUsd)} · {formatVes(finalTotalVes)}
            </span>
          </div>

          <CheckoutPaymentForm
            totalUsd={finalTotalUsd}
            totalVes={finalTotalVes}
            bcvRate={bcvRate}
            paymentData={paymentData}
            onChange={(updated) => setPaymentData((prev) => ({ ...prev, ...updated }))}
          />

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white hover:bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Atrás</span>
            </button>

            <button
              type="button"
              onClick={handleNextFromStep2}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-catador-blue hover:bg-catador-blue-dark px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-all cursor-pointer"
            >
              <span>Revisar Orden</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {currentStep === 3 && (
        <CheckoutStepSummary
          items={items}
          deliveryData={deliveryData}
          paymentData={paymentData}
          subtotalUsd={baseTotals.subtotalUsd}
          subtotalVes={baseTotals.subtotalVes}
          shippingUsd={shippingUsd}
          totalUsd={finalTotalUsd}
          totalVes={finalTotalVes}
          bcvRate={bcvRate}
          deliveryQuote={deliveryQuote}
          isSubmitting={isSubmitting}
          isStoreOpen={schedule.isOpen}
          isEmailConfirmed={isEmailConfirmed}
          onResendConfirmEmail={handleResendCheckoutEmail}
          resendingEmail={checkoutResending}
          resendEmailMsg={checkoutResendMsg}
          onEditStep={(step) => setCurrentStep(step)}
          onProcessOrder={handleProcessOrder}
        />
      )}

      {currentStep === 4 && createdOrder && (
        <CheckoutStepLiveChat initialOrder={createdOrder} userId={userId} />
      )}
    </main>
  );
}
