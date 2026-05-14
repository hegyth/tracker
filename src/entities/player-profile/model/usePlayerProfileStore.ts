import { create } from "zustand";

import type { StratzPlayerSummaryData } from "@/shared/api/stratz/types";

type PlayerProfileState = {
  summary: StratzPlayerSummaryData | null;
  setSummary: (value: StratzPlayerSummaryData | null) => void;
};

export const usePlayerProfileStore = create<PlayerProfileState>((set) => ({
  summary: null,
  setSummary: (value) => {
    set({ summary: value });
  },
}));
