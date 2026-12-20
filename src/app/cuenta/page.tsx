'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { User, Package, Shield, Loader2, ChevronRight, Home } from 'lucide-react';
import { useAccountDashboard } from '@/hooks/useAccountDashboard';
import {
  AccountHero,
  AccountProfileTab,
  AccountOrdersTab,
  AccountSecurityTab,
} from '@/components/account';

export const dynamic = 'force-dynamic';

function CuentaContent() {
  const searchParams = useSearchParams();
  const {
    loading,
    saving,
    saveSuccess,
    saveError,
    user,
    perfil,
    userOrders,
    activeTab,
    setActiveTab,
    formData,
    selectedZone,
    handleFieldChange,
    handleLocationChange,
    handleSaveProfile,
  } = useAccountDashboard(searchParams.get('tab'));

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-catador-blue" strokeWidth={1.5}/>
        <p className="text-xs font-bold text-slate-500">Cargando tu cuenta...</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-6 sm:py-8 max-w-4xl space-y-5">
      <nav aria-label="Navegación" className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
        <Link href="/" className="hover:text-catador-blue flex items-center gap-1">
          <Home className="h-3.5 w-3.5" strokeWidth={1.5}/>
          <span>Inicio</span>
        </Link>
        <ChevronRight className="h-3 w-3" strokeWidth={1.5}/>
        <span className="text-slate-700 font-bold">Mi Cuenta</span>
      </nav>

      <AccountHero user={user} perfil={perfil} orders={userOrders} />

      <div className="flex items-center gap-1.5 p-1 rounded-full bg-white border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('perfil')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer min-h-[44px] ${
            activeTab === 'perfil'
              ? 'bg-catador-blue text-white'
              : 'text-slate-700 hover:text-catador-blue'
          }`}
        >
          <User className="h-4 w-4 shrink-0" strokeWidth={1.5}/>
          <span>Mi Perfil y GPS</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pedidos')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer min-h-[44px] ${
            activeTab === 'pedidos'
              ? 'bg-catador-blue text-white'
              : 'text-slate-700 hover:text-catador-blue'
          }`}
        >
          <Package className="h-4 w-4 shrink-0" strokeWidth={1.5}/>
          <span>Mis Pedidos</span>
          {userOrders.length > 0 && (
            <span
              className={`h-5 min-w-[20px] px-1.5 rounded-full text-xs flex items-center justify-center font-black tabular-nums ${
                activeTab === 'pedidos'
                  ? 'bg-catador-amber text-white'
                  : 'bg-catador-amber-soft text-[#8B3E03]'
              }`}
            >
              {userOrders.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('seguridad')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer min-h-[44px] ${
            activeTab === 'seguridad'
              ? 'bg-catador-blue text-white'
              : 'text-slate-700 hover:text-catador-blue'
          }`}
        >
          <Shield className="h-4 w-4 shrink-0" strokeWidth={1.5}/>
          <span>Seguridad</span>
        </button>
      </div>

      {activeTab === 'perfil' && (
        <AccountProfileTab
          isEmailConfirmed={Boolean(perfil?.correo_confirmado || perfil?.rol === 'admin')}
          userEmail={user?.email}
          selectedZone={selectedZone}
          formData={formData}
          onChange={handleFieldChange}
          onChangeLocation={handleLocationChange}
          onSubmit={handleSaveProfile}
          saving={saving}
          saveSuccess={saveSuccess}
          saveError={saveError}
        />
      )}

      {activeTab === 'pedidos' && <AccountOrdersTab orders={userOrders} />}

      {activeTab === 'seguridad' && <AccountSecurityTab />}
    </main>
  );
}

export default function CuentaPage() {
  return (
    <Suspense
      fallback={
        <main className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-catador-blue" strokeWidth={1.5}/>
          <p className="text-xs font-bold text-slate-500">Cargando...</p>
        </main>
      }
    >
      <CuentaContent />
    </Suspense>
  );
}
