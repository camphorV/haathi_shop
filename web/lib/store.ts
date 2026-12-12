'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CurrencyCode } from './strapi/types';

interface ShopState {
  currency: CurrencyCode;
  compareSlugs: string[];
  recentlyViewed: string[];
  setCurrency: (currency: CurrencyCode) => void;
  toggleCompare: (slug: string) => void;
  removeCompare: (slug: string) => void;
  clearCompare: () => void;
  recordViewed: (slug: string) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      currency: 'USD',
      compareSlugs: [],
      recentlyViewed: [],
      setCurrency: (currency) => set({ currency }),
      toggleCompare: (slug) =>
        set((state) => {
          if (state.compareSlugs.includes(slug)) {
            return { compareSlugs: state.compareSlugs.filter((item) => item !== slug) };
          }
          if (state.compareSlugs.length >= 3) {
            return { compareSlugs: [...state.compareSlugs.slice(1), slug] };
          }
          return { compareSlugs: [...state.compareSlugs, slug] };
        }),
      removeCompare: (slug) =>
        set((state) => ({
          compareSlugs: state.compareSlugs.filter((item) => item !== slug),
        })),
      clearCompare: () => set({ compareSlugs: [] }),
      recordViewed: (slug) =>
        set((state) => ({
          recentlyViewed: [slug, ...state.recentlyViewed.filter((item) => item !== slug)].slice(0, 6),
        })),
    }),
    {
      name: 'haathishop-client-store',
    },
  ),
);
