import { create } from "zustand";

type HeroCatalogState = {
  heroesById: Record<number, string>;
  setHeroes: (heroes: ReadonlyArray<{ id: number; name: string }>) => void;
};

export const useHeroCatalogStore = create<HeroCatalogState>((set) => ({
  heroesById: {},
  setHeroes: (heroes) => {
    const map: Record<number, string> = {};
    for (const h of heroes) {
      map[h.id] = h.name;
    }
    set({ heroesById: map });
  },
}));
