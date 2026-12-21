'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Camera, FileImage, Sliders } from 'lucide-react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { AdminPageHeader, Tab, TabList } from '@/components/admin/ui';
import {
  AdminProductsFiltersPanel,
  AdminProductsPhotoGrid,
  AdminProductsRulesPanel,
  PhotoUploadToolbar,
} from '@/components/admin';
import { useAdminProductPhotos } from '@/hooks/useAdminProductPhotos';

type ProductsViewTab = 'photos' | 'rules';

function AdminProductosContent() {
  const searchParams = useSearchParams();
  const [viewTab, setViewTab] = useState<ProductsViewTab>(() =>
    searchParams.get('view') === 'rules' ? 'rules' : 'photos'
  );

  const {
    selectedGroup,
    setSelectedGroup,
    selectedSubgroup,
    setSelectedSubgroup,
    statusTab,
    setStatusTab,
    onlyInStock,
    setOnlyInStock,
    search,
    setSearch,
    images,
    loading,
    uploading,
    uploadingProductCode,
    uploadProgress,
    deletingCode,
    confirmDeleteCode,
    setConfirmDeleteCode,
    availableSubgroups,
    stats,
    displayedProducts,
    globalFilteredImages,
    resolveProductImageRecord,
    resolveCategoryBadge,
    handleQuickProductUpload,
    handleReplacePhoto,
    handleBatchFiles,
    handleManualUpload,
    executeConfirmDelete,
    reloadPhotos,
  } = useAdminProductPhotos();

  return (
    <main className="p-4 sm:p-6 space-y-5 max-w-6xl min-w-0">
      <AdminPageHeader
        section="Inventario Web"
        title="Productos, Fotos y Reglas"
        description="Administra las fotografías de catálogo, precios por caja, visibilidad web y productos destacados en un solo lugar."
        actions={
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700 bg-white border border-slate-200/90 px-3 py-1.5 rounded-lg tabular-nums">
            <FileImage className="h-4 w-4 text-catador-amber" strokeWidth={1.5} />
            <span>{images.length} Fotos en Nube</span>
          </div>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200/80 px-2 sm:px-4 pt-1.5 overflow-x-auto scrollbar-none no-scrollbar">
        <TabList
          value={viewTab}
          onChange={(val) => setViewTab(val as ProductsViewTab)}
          overflow="scroll"
          hasDivider={false}
          className="px-1"
        >
          <Tab
            value="photos"
            label="Fotografías y Faltantes"
            icon={<Camera className="h-3.5 w-3.5" strokeWidth={1.75} />}
          />
          <Tab
            value="rules"
            label="Reglas, Unidad/Caja y Destacados"
            icon={<Sliders className="h-3.5 w-3.5" strokeWidth={1.75} />}
          />
        </TabList>
      </div>

      {viewTab === 'photos' ? (
        <>
          <PhotoUploadToolbar
            uploading={uploading}
            uploadProgress={uploadProgress}
            onBatchFiles={handleBatchFiles}
            onManualUpload={handleManualUpload}
          />

          <AdminProductsFiltersPanel
            selectedGroup={selectedGroup}
            onSelectGroup={(group) => {
              setSelectedGroup(group);
              setSelectedSubgroup('todos');
            }}
            selectedSubgroup={selectedSubgroup}
            onSelectSubgroup={setSelectedSubgroup}
            availableSubgroups={availableSubgroups}
            search={search}
            onSearchChange={setSearch}
            onlyInStock={onlyInStock}
            onOnlyInStockChange={setOnlyInStock}
            statusTab={statusTab}
            onStatusTabChange={setStatusTab}
            stats={stats}
            totalUploadedImages={images.length}
          />

          <AdminProductsPhotoGrid
            loading={loading}
            selectedGroup={selectedGroup}
            statusTab={statusTab}
            globalFilteredImages={globalFilteredImages}
            displayedProducts={displayedProducts}
            deletingCode={deletingCode}
            uploadingProductCode={uploadingProductCode}
            resolveProductImageRecord={resolveProductImageRecord}
            resolveCategoryBadge={resolveCategoryBadge}
            onDelete={(code) => setConfirmDeleteCode(code)}
            onReplace={handleReplacePhoto}
            onQuickUpload={handleQuickProductUpload}
          />
        </>
      ) : (
        <AdminProductsRulesPanel onPhotoUploaded={() => void reloadPhotos()} />
      )}

      <AlertDialog
        isOpen={Boolean(confirmDeleteCode)}
        onOpenChange={(open) => {
          if (!open && !deletingCode) setConfirmDeleteCode(null);
        }}
        title={`Eliminar fotografía #${confirmDeleteCode || ''}`}
        description="El artículo volverá a mostrarse con la imagen genérica hasta que subas una nueva fotografía."
        cancelLabel="Cancelar"
        actionLabel="Eliminar Fotografía"
        actionVariant="destructive"
        isActionLoading={Boolean(deletingCode)}
        onAction={() => void executeConfirmDelete()}
      />
    </main>
  );
}

export default function AdminProductosPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-slate-500">Cargando módulo de productos...</div>}>
      <AdminProductosContent />
    </Suspense>
  );
}
