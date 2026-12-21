'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from '@astryxdesign/core/Toast';
import { Product, ProductImageMapping } from '@/types';
import {
  deleteProductWebpImage,
  getProductImages,
  revalidateStorefrontCache,
  uploadProductWebpImage,
} from '@/services/cms.service';
import { DEFAULT_GROUPS, DEFAULT_SUBGROUPS } from '@/constants/fallback-products';
import { IMAGE_FALLBACKS } from '@/constants/config';
import type { PhotoStatusTab } from '@/components/admin';

export function useAdminProductPhotos() {
  const showToast = useToast();
  const [selectedGroup, setSelectedGroup] = useState<string>('01');
  const [selectedSubgroup, setSelectedSubgroup] = useState<string>('todos');
  const [statusTab, setStatusTab] = useState<PhotoStatusTab>('missing');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  const [images, setImages] = useState<ProductImageMapping[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadingProductCode, setUploadingProductCode] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (selectedGroup === 'GLOBAL_UPLOADED') {
        const imgs = await getProductImages();
        setImages(imgs);
        setCatalogProducts([]);
      } else {
        const [imgs, catRes] = await Promise.all([
          getProductImages(),
          fetch(`/api/catalog?codGrupo=${selectedGroup}&includeHidden=true`),
        ]);
        const catJson = await catRes.json();
        setImages(imgs);
        setCatalogProducts(catJson.products || []);
      }
    } catch (err) {
      console.error('Error cargando catálogo fotográfico:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedGroup]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const imagesByCodeMap = useMemo(() => {
    const map = new Map<string, ProductImageMapping>();
    images.forEach((img) => {
      const clean = img.codigo_articulo.trim();
      map.set(clean, img);
      map.set(clean.toLowerCase(), img);
    });
    return map;
  }, [images]);

  const resolveProductImageRecord = useCallback(
    (product: Product): ProductImageMapping | undefined => {
      const idClean = product.id.trim();
      const skuClean = product.sku.trim();
      const matched =
        imagesByCodeMap.get(idClean) ||
        imagesByCodeMap.get(idClean.toLowerCase()) ||
        imagesByCodeMap.get(skuClean) ||
        imagesByCodeMap.get(skuClean.toLowerCase());
      if (matched) return matched;

      const primaryImg = product.images?.[0];
      if (primaryImg && primaryImg !== IMAGE_FALLBACKS.product) {
        return {
          codigo_articulo: product.id,
          nombre_articulo: product.name,
          imagen_url: primaryImg,
          nombre_archivo: `${product.id}.webp`,
          formato: 'webp',
        };
      }
      return undefined;
    },
    [imagesByCodeMap]
  );

  const resolveCategoryBadge = useCallback(
    (product: Product): string => {
      const groupName =
        DEFAULT_GROUPS.find((g) => g.CodGrupo === (product.codGrupo || selectedGroup))?.Nombre ||
        'CATÁLOGO';
      const subList = DEFAULT_SUBGROUPS[product.codGrupo || selectedGroup] || [];
      const subName = subList.find(
        (s) => s.CodSubgrupo === String(product.codSubgrupo || '').trim()
      )?.Nombre;
      return subName ? `${groupName} • ${subName}` : groupName;
    },
    [selectedGroup]
  );

  const availableSubgroups = useMemo(() => {
    if (selectedGroup === 'GLOBAL_UPLOADED') return [];
    const predefined = DEFAULT_SUBGROUPS[selectedGroup] || [];
    const counts = new Map<string, number>();
    catalogProducts.forEach((p) => {
      const sub = String(p.codSubgrupo || '').trim();
      if (sub) counts.set(sub, (counts.get(sub) || 0) + 1);
    });
    return predefined.filter((s) => (counts.get(s.CodSubgrupo) || 0) > 0 || predefined.length <= 8);
  }, [selectedGroup, catalogProducts]);

  const baseFilteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalogProducts.filter((p) => {
      if (selectedSubgroup !== 'todos' && String(p.codSubgrupo || '').trim() !== selectedSubgroup) {
        return false;
      }
      if (onlyInStock && p.stockQuantity <= 0) return false;
      if (q) {
        const match =
          p.id.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [catalogProducts, selectedSubgroup, onlyInStock, search]);

  const stats = useMemo(() => {
    let assigned = 0;
    let missing = 0;
    let missingWithStock = 0;
    baseFilteredProducts.forEach((p) => {
      if (resolveProductImageRecord(p)) assigned++;
      else {
        missing++;
        if (p.stockQuantity > 0) missingWithStock++;
      }
    });
    const total = baseFilteredProducts.length;
    return {
      total,
      assigned,
      missing,
      missingWithStock,
      coveragePercent: total > 0 ? Math.round((assigned / total) * 100) : 0,
    };
  }, [baseFilteredProducts, resolveProductImageRecord]);

  const displayedProducts = useMemo(() => {
    if (statusTab === 'missing') return baseFilteredProducts.filter((p) => !resolveProductImageRecord(p));
    if (statusTab === 'assigned') return baseFilteredProducts.filter((p) => Boolean(resolveProductImageRecord(p)));
    return baseFilteredProducts;
  }, [baseFilteredProducts, statusTab, resolveProductImageRecord]);

  const globalFilteredImages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return images.filter(
      (item) =>
        item.codigo_articulo.toLowerCase().includes(q) ||
        (item.nombre_articulo && item.nombre_articulo.toLowerCase().includes(q))
    );
  }, [images, search]);

  const upsertLocalImage = (saved: ProductImageMapping) => {
    setImages((prev) => [
      saved,
      ...prev.filter(
        (i) => i.codigo_articulo.trim().toLowerCase() !== saved.codigo_articulo.trim().toLowerCase()
      ),
    ]);
  };

  const handleQuickProductUpload = async (product: Product, file: File) => {
    setUploadingProductCode(product.id);
    try {
      const saved = await uploadProductWebpImage(file, product.id, product.name);
      await revalidateStorefrontCache();
      upsertLocalImage(saved);
      showToast({ body: `Foto asignada a ${product.name}` });
    } catch (err) {
      showToast({
        body: 'Error subiendo fotografía: ' + (err instanceof Error ? err.message : 'Intenta nuevamente'),
        type: 'error',
      });
    } finally {
      setUploadingProductCode(null);
    }
  };

  const handleReplacePhoto = async (codigo: string, nombre: string | undefined, file: File) => {
    setUploadingProductCode(codigo);
    try {
      const saved = await uploadProductWebpImage(file, codigo, nombre);
      await revalidateStorefrontCache();
      upsertLocalImage(saved);
      showToast({ body: `Fotografía actualizada (#${codigo})` });
    } catch (err) {
      showToast({
        body: 'Error actualizando imagen: ' + (err instanceof Error ? err.message : 'Intenta nuevamente'),
        type: 'error',
      });
    } finally {
      setUploadingProductCode(null);
    }
  };

  const handleBatchFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadProgress(`Procesando 0 de ${files.length} imágenes...`);
    let count = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const code = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      const matchedProd = catalogProducts.find(
        (p) => p.id.trim().toLowerCase() === code.trim().toLowerCase()
      );
      try {
        setUploadProgress(`Subiendo ${i + 1} de ${files.length}: ${code}...`);
        await uploadProductWebpImage(file, code, matchedProd?.name);
        count++;
      } catch (err) {
        console.error(`Error subiendo ${code}:`, err);
      }
    }

    setUploading(false);
    setUploadProgress(null);
    await revalidateStorefrontCache();
    showToast({ body: `${count} fotografía(s) vinculadas correctamente.` });
    void loadData();
  };

  const handleManualUpload = async (code: string, name: string, file: File) => {
    setUploading(true);
    try {
      const matchedProd = catalogProducts.find(
        (p) => p.id.trim().toLowerCase() === code.trim().toLowerCase()
      );
      await uploadProductWebpImage(file, code, name || matchedProd?.name || undefined);
      await revalidateStorefrontCache();
      showToast({ body: `Fotografía vinculada al código ${code}` });
      void loadData();
    } catch (err) {
      showToast({
        body: 'Error subiendo imagen: ' + (err instanceof Error ? err.message : 'Intenta nuevamente'),
        type: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  const executeConfirmDelete = async () => {
    if (!confirmDeleteCode) return;
    setDeletingCode(confirmDeleteCode);
    try {
      await deleteProductWebpImage(confirmDeleteCode);
      await revalidateStorefrontCache();
      setImages((prev) => prev.filter((i) => i.codigo_articulo !== confirmDeleteCode));
      showToast({ body: `Fotografía #${confirmDeleteCode} eliminada.` });
      setConfirmDeleteCode(null);
    } catch (err) {
      showToast({
        body: 'Error eliminando imagen: ' + (err instanceof Error ? err.message : 'Intenta nuevamente'),
        type: 'error',
      });
    } finally {
      setDeletingCode(null);
    }
  };

  return {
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
    reloadPhotos: loadData,
  };
}
