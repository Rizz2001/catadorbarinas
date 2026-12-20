'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UiStoreState {
  /**
   * Por defecto false: los clientes no ven productos sin stock salvo que activen la píldora.
   */
  showOutOfStock: boolean;
  setShowOutOfStock: (show: boolean) => void;
  toggleShowOutOfStock: () => void;
}

export const useUiStore = create<UiStoreState>()(
  persist(
    (set) => ({
      showOutOfStock: false,
      setShowOutOfStock: (show: boolean) => set({ showOutOfStock: show }),
      toggleShowOutOfStock: () =>
        set((state) => ({ showOutOfStock: !state.showOutOfStock })),
    }),
    {
      name: 'gran-catador-ui',
    }
  )
);
