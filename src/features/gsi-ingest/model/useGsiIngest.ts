import { useEffect } from "react";

import { useDraftGsiStore } from "@/entities/dota-draft";

export function useGsiIngest(): void {
  const setPayload = useDraftGsiStore((s) => s.setPayload);

  useEffect(() => {
    return window.electronAPI.onGsiUpdate((payload) => {
      setPayload(payload);
    });
  }, [setPayload]);
}
