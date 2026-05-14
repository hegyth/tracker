import { create } from "zustand";
import { persist } from "zustand/middleware";

type StratzSettingsState = {
  stratzToken: string;
  steamProfileInput: string;
  setStratzToken: (value: string) => void;
  setSteamProfileInput: (value: string) => void;
};

export const useStratzSettingsStore = create<StratzSettingsState>()(
  persist(
    (set) => ({
      stratzToken: "",
      steamProfileInput: "",
      setStratzToken: (value) => {
        set({ stratzToken: value });
      },
      setSteamProfileInput: (value) => {
        set({ steamProfileInput: value });
      },
    }),
    { name: "tracker-stratz-settings" },
  ),
);
