'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AdminPageHeader, SegmentedControl, SegmentedControlItem } from '@/components/admin/ui';
import { useToast } from '@astryxdesign/core/Toast';
import { AlliedBrand, FaqItem } from '@/types';
import {
  deleteAlliedBrand,
  deleteFaqItem,
  getAlliedBrands,
  getFaqItems,
  revalidateStorefrontCache,
  upsertAlliedBrand,
  upsertFaqItem,
} from '@/services/cms.service';
import { AlliedBrandsManager } from '@/components/admin/aliados/AlliedBrandsManager';
import { FaqItemsManager } from '@/components/admin/aliados/FaqItemsManager';

export default function AdminAliadosFaqPage() {
  const showToast = useToast();
  const [activeTab, setActiveTab] = useState<'brands' | 'faq'>('brands');
  const [brands, setBrands] = useState<AlliedBrand[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [bList, fList] = await Promise.all([getAlliedBrands(false), getFaqItems(false)]);
      setBrands(bList);
      setFaqs(fList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([getAlliedBrands(false), getFaqItems(false)]).then(([bList, fList]) => {
      if (active) {
        setBrands(bList);
        setFaqs(fList);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="p-4 sm:p-6 space-y-5 max-w-5xl min-w-0">
      <AdminPageHeader
        section="Confianza Comercial & Soporte"
        title="Empresas Aliadas y Preguntas Frecuentes"
        description="Gestiona las marcas distribuidoras oficiales en portada y el centro de ayuda al cliente."
        actions={
          <SegmentedControl
            size="md"
            label="Sección de Aliados y Soporte"
            value={activeTab}
            onChange={(val) => setActiveTab(val as 'brands' | 'faq')}
          >
            <SegmentedControlItem value="brands" label={`Empresas Aliadas (${brands.length})`} />
            <SegmentedControlItem value="faq" label={`Preguntas Frecuentes (${faqs.length})`} />
          </SegmentedControl>
        }
      />

      {loading ? (
        <div className="p-12 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-catador-blue" strokeWidth={1.5} />
          <span>Cargando registros...</span>
        </div>
      ) : activeTab === 'brands' ? (
        <AlliedBrandsManager
          brands={brands}
          onAdd={async (brand) => {
            await upsertAlliedBrand(brand);
            await revalidateStorefrontCache();
            showToast({ body: 'Empresa aliada agregada correctamente.' });
            await loadAll();
          }}
          onDelete={async (id) => {
            await deleteAlliedBrand(id);
            await revalidateStorefrontCache();
            showToast({ body: 'Empresa aliada eliminada.' });
            await loadAll();
          }}
        />
      ) : (
        <FaqItemsManager
          faqs={faqs}
          onAdd={async (faq) => {
            await upsertFaqItem(faq);
            await revalidateStorefrontCache();
            showToast({ body: 'Pregunta frecuente publicada.' });
            await loadAll();
          }}
          onDelete={async (id) => {
            await deleteFaqItem(id);
            await revalidateStorefrontCache();
            showToast({ body: 'Pregunta frecuente eliminada.' });
            await loadAll();
          }}
        />
      )}
    </main>
  );
}
