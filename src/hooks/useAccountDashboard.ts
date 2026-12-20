'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useDeliveryStore } from '@/store/useDeliveryStore';
import { BARINAS_ZONE_COORDS, hasValidGpsCoordinates } from '@/lib/delivery';
import type { PedidoConDetalles } from '@/types';
import type { Database } from '@/types/supabase';

type PerfilRow = Database['public']['Tables']['perfiles']['Row'];
export type AccountTab = 'perfil' | 'pedidos' | 'seguridad';

export function useAccountDashboard(initialTabParam: string | null) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [perfil, setPerfil] = useState<PerfilRow | null>(null);
  const [userOrders, setUserOrders] = useState<PedidoConDetalles[]>([]);
  const [activeTab, setActiveTab] = useState<AccountTab>(
    initialTabParam === 'pedidos'
      ? 'pedidos'
      : initialTabParam === 'seguridad'
      ? 'seguridad'
      : 'perfil'
  );

  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    telefono: '',
    direccion: '',
    latitud: null as number | null,
    longitud: null as number | null,
  });
  const [selectedZone, setSelectedZone] = useState('');

  useEffect(() => {
    if (
      initialTabParam === 'pedidos' ||
      initialTabParam === 'seguridad' ||
      initialTabParam === 'perfil'
    ) {
      const timer = setTimeout(() => setActiveTab(initialTabParam), 0);
      return () => clearTimeout(timer);
    }
  }, [initialTabParam]);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        setLoading(true);
        let currentUser = (await supabase.auth.getUser()).data.user;
        if (!currentUser) {
          const session = (await supabase.auth.getSession()).data.session;
          currentUser = session?.user || null;
        }

        if (!currentUser) {
          window.location.replace('/login?redirect=/cuenta');
          return;
        }

        if (!mounted) return;
        setUser(currentUser);

        const { data: p } = await supabase
          .from('perfiles')
          .select('*')
          .eq('id', currentUser.id)
          .single();

        if (p && mounted) {
          const prof = p as PerfilRow;
          setPerfil(prof);
          setFormData({
            nombre: prof.nombre || '',
            cedula: prof.cedula || '',
            telefono: prof.telefono || '',
            direccion: prof.direccion || '',
            latitud: prof.latitud ?? null,
            longitud: prof.longitud ?? null,
          });
          useDeliveryStore.getState().hydrateFromProfile({
            userId: currentUser.id,
            direccion: prof.direccion || null,
            latitud: typeof prof.latitud === 'number' ? prof.latitud : null,
            longitud: typeof prof.longitud === 'number' ? prof.longitud : null,
          });
          const matchedZone = Object.keys(BARINAS_ZONE_COORDS).find((z) =>
            (prof.direccion || '').toLowerCase().includes(z.toLowerCase())
          );
          if (matchedZone) setSelectedZone(matchedZone);
        }

        const res = await fetch('/api/pedidos');
        if (res.ok && mounted) {
          const json = await res.json();
          if (Array.isArray(json.orders)) {
            setUserOrders(json.orders);
          }
        }
      } catch (err) {
        console.error('Error cargando cuenta:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLocationChange = (lat: number | null, lng: number | null) => {
    setFormData((prev) => ({ ...prev, latitud: lat, longitud: lng }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      const payload = {
        nombre: formData.nombre,
        cedula: formData.cedula,
        telefono: formData.telefono,
        direccion: formData.direccion,
        latitud: formData.latitud ?? null,
        longitud: formData.longitud ?? null,
        updated_at: new Date().toISOString(),
      };

      const { error } = perfil
        ? await supabase.from('perfiles').update(payload).eq('id', user.id)
        : await supabase.from('perfiles').upsert({ id: user.id, ...payload, rol: 'cliente' });

      if (error) throw error;

      setPerfil((prev) =>
        prev ? { ...prev, ...payload } : ({ id: user.id, ...payload, rol: 'cliente' } as PerfilRow)
      );
      useDeliveryStore.getState().applyProfileSavedLocation({
        userId: user.id,
        direccion: formData.direccion,
        latitud: hasValidGpsCoordinates(formData.latitud, formData.longitud)
          ? formData.latitud
          : null,
        longitud: hasValidGpsCoordinates(formData.latitud, formData.longitud)
          ? formData.longitud
          : null,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err: unknown) {
      console.error('Error guardando perfil:', err);
      const errObj = err as { message?: string; details?: string };
      setSaveError(
        errObj?.message ||
          errObj?.details ||
          (err instanceof Error ? err.message : 'Error al guardar los datos')
      );
    } finally {
      setSaving(false);
    }
  };

  return {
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
  };
}
