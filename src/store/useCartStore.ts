import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, CartTotals, Product, PurchaseMode } from '@/types';
import { calculateCartTotals, DEFAULT_BCV_RATE } from '@/lib/currency';
import {
  getDefaultPurchaseMode,
  getMaxAllowedQuantity,
  getUnitsPerPurchaseMode,
  hasValidPrice,
  validateStockAddition,
} from '@/lib/inventory';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  notes: string;
  lastStockWarning: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  clearStockWarning: () => void;
  addItem: (
    product: Product,
    quantity?: number,
    purchaseMode?: PurchaseMode,
    openDrawer?: boolean
  ) => { added: boolean; message?: string };
  removeItem: (productId: string, purchaseMode?: PurchaseMode) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    purchaseMode?: PurchaseMode
  ) => void;
  switchPurchaseMode: (
    productId: string,
    currentMode: PurchaseMode,
    nextMode: PurchaseMode
  ) => void;
  clearCart: () => void;
  reconcileProducts: (freshProducts: Product[]) => void;
  setNotes: (notes: string) => void;
  getTotals: (bcvRate?: number) => CartTotals;
  getTotalItemsCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      notes: '',
      lastStockWarning: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false, lastStockWarning: null }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      clearStockWarning: () => set({ lastStockWarning: null }),

      addItem: (
        product: Product,
        quantity = 1,
        purchaseMode?: PurchaseMode,
        openDrawer = true
      ) => {
        const mode: PurchaseMode = purchaseMode || getDefaultPurchaseMode(product);
        const currentItems = get().items;

        if (!hasValidPrice(product, mode)) {
          const label = mode === 'caja' ? 'caja' : 'unidad';
          const msg = `La presentación por ${label} de "${product.name}" no tiene precio disponible.`;
          set({ lastStockWarning: msg });
          return { added: false, message: msg };
        }

        // Si el producto no permite venta sin stock y su stock es 0 o inferior
        if (!product.allowBackorder && (!product.inStock || (product.stockQuantity ?? 0) <= 0)) {
          const msg = `El producto "${product.name}" está agotado en inventario.`;
          set({ lastStockWarning: msg });
          return { added: false, message: msg };
        }

        const validation = validateStockAddition(
          product,
          mode,
          quantity,
          currentItems
        );

        if (!validation.allowed || validation.allowedQuantityToAdd <= 0) {
          set({
            lastStockWarning:
              validation.message ||
              `Stock insuficiente para ${product.name} (${product.stockQuantity} unidades disponibles).`,
          });
          return { added: false, message: validation.message };
        }

        const qtyToAdd = validation.allowedQuantityToAdd;

        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.product.id === product.id &&
              (item.purchaseMode || 'unidad') === mode
          );

          if (existingIndex > -1) {
            const updatedItems = [...state.items];
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              product,
              purchaseMode: mode,
              quantity: updatedItems[existingIndex].quantity + qtyToAdd,
            };
            return {
              items: updatedItems,
              isOpen: openDrawer ? true : state.isOpen,
              lastStockWarning: validation.message || null,
            };
          }

          return {
            items: [
              ...state.items,
              { product, quantity: qtyToAdd, purchaseMode: mode },
            ],
            isOpen: openDrawer ? true : state.isOpen,
            lastStockWarning: validation.message || null,
          };
        });

        return { added: true, message: validation.message };
      },

      removeItem: (productId: string, purchaseMode?: PurchaseMode) => {
        set((state) => ({
          items: state.items.filter((item) => {
            if (item.product.id !== productId) return true;
            if (!purchaseMode) return false;
            return (item.purchaseMode || 'unidad') !== purchaseMode;
          }),
          lastStockWarning: null,
        }));
      },

      updateQuantity: (
        productId: string,
        quantity: number,
        purchaseMode?: PurchaseMode
      ) => {
        if (quantity <= 0) {
          get().removeItem(productId, purchaseMode);
          return;
        }

        set((state) => {
          let warning: string | null = null;
          const updatedItems = state.items
            .map((item) => {
              const itemMode = item.purchaseMode || 'unidad';
              const matches =
                item.product.id === productId &&
                (!purchaseMode || itemMode === purchaseMode);

              if (!matches) return item;

              if (!hasValidPrice(item.product, itemMode)) {
                warning = `"${item.product.name}" fue removido porque su presentación ya no tiene precio disponible.`;
                return { ...item, quantity: 0 };
              }

              // Calcular stock disponible excluyendo la cantidad actual de este mismo ítem
              const otherItems = state.items.filter(
                (i) => !(i.product.id === productId && (i.purchaseMode || 'unidad') === itemMode)
              );
              const maxAllowed = getMaxAllowedQuantity(
                item.product,
                itemMode,
                otherItems
              );

              // Si el producto no permite venta sin stock y no queda nada disponible
              if (!item.product.allowBackorder && maxAllowed <= 0) {
                warning = `El producto "${item.product.name}" ya no cuenta con stock disponible en inventario.`;
                return { ...item, quantity: 0 };
              }

              const finalQty = item.product.allowBackorder
                ? Math.max(1, quantity)
                : Math.min(quantity, maxAllowed);

              if (quantity > maxAllowed && !item.product.allowBackorder) {
                const unitsPerBox = getUnitsPerPurchaseMode(item.product, 'caja');
                warning =
                  itemMode === 'caja'
                    ? `Stock máximo alcanzado: ${maxAllowed} ${
                        maxAllowed === 1 ? 'caja' : 'cajas'
                      } de ${unitsPerBox} und (${item.product.stockQuantity} unidades en inventario).`
                    : `Stock máximo disponible en inventario: ${maxAllowed} unidades.`;
              }

              return { ...item, quantity: finalQty };
            })
            .filter((item) => item.quantity > 0);

          return { items: updatedItems, lastStockWarning: warning };
        });
      },

      switchPurchaseMode: (
        productId: string,
        currentMode: PurchaseMode,
        nextMode: PurchaseMode
      ) => {
        if (currentMode === nextMode) return;

        set((state) => {
          const sourceItem = state.items.find(
            (i) =>
              i.product.id === productId &&
              (i.purchaseMode || 'unidad') === currentMode
          );
          if (!sourceItem) return state;

          if (!hasValidPrice(sourceItem.product, nextMode)) {
            const label = nextMode === 'caja' ? 'caja' : 'unidad';
            return {
              ...state,
              lastStockWarning: `La presentación por ${label} de "${sourceItem.product.name}" no tiene precio disponible.`,
            };
          }

          const otherItems = state.items.filter(
            (i) =>
              !(
                i.product.id === productId &&
                (i.purchaseMode || 'unidad') === currentMode
              )
          );

          const maxAllowed = getMaxAllowedQuantity(
            sourceItem.product,
            nextMode,
            otherItems
          );

          if (maxAllowed <= 0 && !sourceItem.product.allowBackorder) {
            const unitsPerBox = getUnitsPerPurchaseMode(
              sourceItem.product,
              'caja'
            );
            return {
              ...state,
              lastStockWarning: `No hay suficientes botellas (${sourceItem.product.stockQuantity} disponibles) para armar una caja de ${unitsPerBox} unidades.`,
            };
          }

          const existingTargetIdx = otherItems.findIndex(
            (i) =>
              i.product.id === productId &&
              (i.purchaseMode || 'unidad') === nextMode
          );

          if (existingTargetIdx > -1) {
            const merged = [...otherItems];
            const currentTargetQty = merged[existingTargetIdx].quantity;
            const newTotalQty = Math.min(
              currentTargetQty + 1,
              Math.max(1, maxAllowed)
            );
            merged[existingTargetIdx] = {
              ...merged[existingTargetIdx],
              quantity: newTotalQty,
            };
            return { items: merged, lastStockWarning: null };
          }

          return {
            items: [
              ...otherItems,
              {
                product: sourceItem.product,
                quantity: 1,
                purchaseMode: nextMode,
              },
            ],
            lastStockWarning: null,
          };
        });
      },

      clearCart: () => set({ items: [], lastStockWarning: null }),

      reconcileProducts: (freshProducts: Product[]) => {
        if (!Array.isArray(freshProducts) || freshProducts.length === 0) return;
        const freshMap = new Map(freshProducts.map((p) => [p.id, p]));

        set((state) => {
          let warning: string | null = null;
          const nextItems: CartItem[] = [];

          for (const item of state.items) {
            const latest = freshMap.get(item.product.id);
            const mode = item.purchaseMode || 'unidad';
            if (!latest) {
              if (!hasValidPrice(item.product, mode)) {
                warning = `"${item.product.name}" fue removido porque no tiene precio disponible.`;
                continue;
              }
              nextItems.push(item);
              continue;
            }
            if (latest.hiddenFromStore) {
              warning = `"${latest.name}" ya no está disponible en la tienda.`;
              continue;
            }
            if (!hasValidPrice(latest, mode)) {
              warning = `"${latest.name}" ya no tiene precio disponible en esta presentación.`;
              continue;
            }
            const maxAllowed = getMaxAllowedQuantity(latest, mode, nextItems);
            if (!latest.allowBackorder && maxAllowed <= 0) {
              warning = `"${latest.name}" se quedó sin stock suficiente.`;
              continue;
            }
            const clampedQty = latest.allowBackorder
              ? item.quantity
              : Math.min(item.quantity, maxAllowed);
            if (clampedQty < item.quantity) {
              warning = `Cantidad de "${latest.name}" ajustada al stock actual (${clampedQty}).`;
            }
            nextItems.push({ ...item, product: latest, quantity: clampedQty });
          }

          return {
            items: nextItems,
            lastStockWarning: warning ?? state.lastStockWarning,
          };
        });
      },

      setNotes: (notes: string) => set({ notes }),

      getTotalItemsCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotals: (bcvRate = DEFAULT_BCV_RATE): CartTotals => {
        return calculateCartTotals(get().items, bcvRate);
      },
    }),
    {
      name: 'gran-catador-cart',
      partialize: (state) => ({ items: state.items, notes: state.notes }),
      onRehydrateStorage: () => (state) => {
        if (!state || !Array.isArray(state.items)) return;
        const validItems = state.items.filter((item) =>
          hasValidPrice(item.product, item.purchaseMode || 'unidad')
        );
        if (validItems.length !== state.items.length) {
          state.items = validItems;
          state.lastStockWarning =
            'Se removieron artículos sin precio válido de tu carrito guardado.';
        }
      },
    }
  )
);
