import { CartItem, Product, PurchaseMode, SaleMode } from '@/types';

/**
 * Valida estrictamente si una presentación posee un precio vendible mayor a $0.
 */
export function hasValidPrice(
  product: Product,
  mode: PurchaseMode = 'unidad'
): boolean {
  if (mode === 'caja') {
    return (
      typeof product.boxPriceUsd === 'number' &&
      Number.isFinite(product.boxPriceUsd) &&
      product.boxPriceUsd > 0
    );
  }
  return (
    typeof product.priceUsd === 'number' &&
    Number.isFinite(product.priceUsd) &&
    product.priceUsd > 0
  );
}

/**
 * Devuelve el modo de compra inicial permitido según la configuración y precio válido.
 */
export function getDefaultPurchaseMode(product: Product): PurchaseMode {
  if (product.saleMode === 'solo_caja') return 'caja';
  if (!hasValidPrice(product, 'unidad') && canBuyBox(product)) return 'caja';
  return 'unidad';
}

export function canBuyUnit(product: Product): boolean {
  return (product.saleMode || 'ambos') !== 'solo_caja' && hasValidPrice(product, 'unidad');
}

export function canBuyBox(product: Product): boolean {
  return (product.saleMode || 'ambos') !== 'solo_unidad' && hasValidPrice(product, 'caja');
}

/**
 * Devuelve cuántas unidades base de inventario consume 1 ítem en la modalidad elegida.
 */
export function getUnitsPerPurchaseMode(
  product: Product,
  mode: PurchaseMode = 'unidad'
): number {
  if (mode === 'caja') {
    return Math.max(2, Math.floor(product.unitsPerBox || 12));
  }
  return 1;
}

/**
 * Devuelve el precio unitario en USD según la modalidad elegida ('unidad' o 'caja').
 * Nunca hereda ni multiplica el precio de unidad hacia caja si el precio de caja es <= 0.
 */
export function getEffectivePriceUsd(
  product: Product,
  mode: PurchaseMode = 'unidad'
): number {
  if (mode === 'caja') {
    if (hasValidPrice(product, 'caja')) {
      return Number(product.boxPriceUsd!.toFixed(2));
    }
    return 0;
  }
  if (hasValidPrice(product, 'unidad')) {
    return Number(product.priceUsd.toFixed(2));
  }
  return 0;
}

/**
 * Calcula cuántas unidades base del mismo producto están ya comprometidas en el carrito.
 */
function getCommittedBaseUnits(
  items: CartItem[],
  productId: string,
  excludeMode?: PurchaseMode
): number {
  return items.reduce((sum, item) => {
    if (item.product.id !== productId) return sum;
    const itemMode = item.purchaseMode || 'unidad';
    if (excludeMode && itemMode === excludeMode) return sum;
    return sum + item.quantity * getUnitsPerPurchaseMode(item.product, itemMode);
  }, 0);
}

/**
 * Calcula la cantidad máxima que se puede tener en el carrito para un producto y modalidad
 * sin superar jamás el stock real ni permitir presentaciones sin precio válido (> 0).
 */
export function getMaxAllowedQuantity(
  product: Product,
  mode: PurchaseMode = 'unidad',
  currentCartItems: CartItem[] = []
): number {
  const saleMode: SaleMode = product.saleMode || 'ambos';
  if (saleMode === 'solo_unidad' && mode === 'caja') return 0;
  if (saleMode === 'solo_caja' && mode === 'unidad') return 0;
  if (!hasValidPrice(product, mode)) return 0;

  const totalStockUnits = Math.max(0, Math.floor(product.stockQuantity || 0));

  if (!product.allowBackorder && totalStockUnits <= 0) {
    return 0;
  }

  if (product.allowBackorder) {
    return 999;
  }

  const committedByOtherMode = getCommittedBaseUnits(
    currentCartItems,
    product.id,
    mode
  );
  const availableBaseUnits = Math.max(0, totalStockUnits - committedByOtherMode);
  const unitsPerItem = getUnitsPerPurchaseMode(product, mode);

  return Math.max(0, Math.floor(availableBaseUnits / unitsPerItem));
}

/**
 * Valida si es posible agregar `quantityToAdd` de `(product, mode)` al carrito actual.
 */
export function validateStockAddition(
  product: Product,
  mode: PurchaseMode,
  quantityToAdd: number,
  currentCartItems: CartItem[]
): {
  allowed: boolean;
  allowedQuantityToAdd: number;
  maxTotalForMode: number;
  availableUnitsTotal: number;
  requiredUnits: number;
  message?: string;
} {
  if (!hasValidPrice(product, mode)) {
    const label = mode === 'caja' ? 'caja' : 'unidad';
    return {
      allowed: false,
      allowedQuantityToAdd: 0,
      maxTotalForMode: 0,
      availableUnitsTotal: Math.max(0, Math.floor(product.stockQuantity || 0)),
      requiredUnits: 0,
      message: `La presentación por ${label} de "${product.name}" no tiene precio disponible.`,
    };
  }

  const unitsPerItem = getUnitsPerPurchaseMode(product, mode);
  const existingItem = currentCartItems.find(
    (i) => i.product.id === product.id && (i.purchaseMode || 'unidad') === mode
  );
  const currentModeQty = existingItem ? existingItem.quantity : 0;
  const maxTotalForMode = getMaxAllowedQuantity(product, mode, currentCartItems);
  const availableToAdd = Math.max(0, maxTotalForMode - currentModeQty);
  const totalStockUnits = Math.max(0, Math.floor(product.stockQuantity || 0));
  const requiredUnits = (currentModeQty + quantityToAdd) * unitsPerItem;

  if (!product.allowBackorder && totalStockUnits <= 0) {
    return {
      allowed: false,
      allowedQuantityToAdd: 0,
      maxTotalForMode: 0,
      availableUnitsTotal: 0,
      requiredUnits: 0,
      message: `El producto "${product.name}" se encuentra agotado en inventario.`,
    };
  }

  if (product.allowBackorder) {
    return {
      allowed: true,
      allowedQuantityToAdd: quantityToAdd,
      maxTotalForMode: 999,
      availableUnitsTotal: totalStockUnits,
      requiredUnits,
    };
  }

  if (availableToAdd <= 0) {
    const label = mode === 'caja' ? `caja (${unitsPerItem} und)` : 'unidad';
    return {
      allowed: false,
      allowedQuantityToAdd: 0,
      maxTotalForMode,
      availableUnitsTotal: totalStockUnits,
      requiredUnits,
      message:
        totalStockUnits < unitsPerItem && mode === 'caja'
          ? `Stock insuficiente para 1 ${label}. Solo quedan ${totalStockUnits} unidades en inventario.`
          : `Has alcanzado el tope disponible en inventario (${totalStockUnits} unidades).`,
    };
  }

  if (quantityToAdd > availableToAdd) {
    return {
      allowed: true,
      allowedQuantityToAdd: availableToAdd,
      maxTotalForMode,
      availableUnitsTotal: totalStockUnits,
      requiredUnits: (currentModeQty + availableToAdd) * unitsPerItem,
      message: `Ajustado al máximo disponible en inventario (${maxTotalForMode} ${
        mode === 'caja' ? 'cajas' : 'unidades'
      } = ${totalStockUnits} botellas/und).`,
    };
  }

  return {
    allowed: true,
    allowedQuantityToAdd: quantityToAdd,
    maxTotalForMode,
    availableUnitsTotal: totalStockUnits,
    requiredUnits,
  };
}
