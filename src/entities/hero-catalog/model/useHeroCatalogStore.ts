import { create } from "zustand";

import type { HeroCatalogEntry } from "@/shared/lib/build-hero-catalog";

type HeroCatalogState = {
  heroesById: Record<number, HeroCatalogEntry>;
  setHeroes: (heroes: readonly HeroCatalogEntry[]) => void;
};

export const useHeroCatalogStore = create<HeroCatalogState>((set) => ({
  heroesById: {},
  setHeroes: (heroes) => {
    const map: Record<number, HeroCatalogEntry> = {};
    for (const h of heroes) {
      map[h.id] = h;
    }
    set({ heroesById: map });
  },
}));
