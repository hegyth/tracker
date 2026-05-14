import { create } from "zustand";

type DraftGsiState = {
  raw: unknown | null;
  receivedAt: number | null;
  setPayload: (payload: unknown) => void;
};

export const useDraftGsiStore = create<DraftGsiState>((set) => ({
  raw: null,
  receivedAt: null,
  setPayload: (payload) => {
    set({ raw: payload, receivedAt: Date.now() });
  },
}));
