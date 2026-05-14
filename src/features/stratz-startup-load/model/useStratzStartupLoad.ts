import { useEffect } from "react";

import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { usePlayerProfileStore } from "@/entities/player-profile";
import { useStratzSettingsStore } from "@/entities/stratz-settings";
import { fetchPlayerSummary } from "@/shared/api/stratz/request";
import { buildHeroCatalogFromApis } from "@/shared/lib/build-hero-catalog";
import { parseSteamAccountId } from "@/shared/lib/steam-account-id";

/**
 * При наличии токена STRATZ и Steam-профиля параллельно загружает каталог героев
 * и сводку профиля (как кнопки в Settings).
 */
export function useStratzStartupLoad(): void {
  const token = useStratzSettingsStore((s) => s.stratzToken);
  const steamInput = useStratzSettingsStore((s) => s.steamProfileInput);
  const setHeroes = useHeroCatalogStore((s) => s.setHeroes);
  const setSummary = usePlayerProfileStore((s) => s.setSummary);

  useEffect(() => {
    const t = token.trim();
    const steam = steamInput.trim();
    if (!t || !steam) {
      return;
    }

    let steamAccountId: number;
    try {
      steamAccountId = parseSteamAccountId(steam);
    } catch {
      return;
    }

    let cancelled = false;

    void (async () => {
      const [profileResult, heroesResult] = await Promise.allSettled([
        fetchPlayerSummary(steamAccountId, t),
        buildHeroCatalogFromApis(t),
      ]);

      if (cancelled) {
        return;
      }

      if (profileResult.status === "fulfilled") {
        setSummary(profileResult.value);
      } else {
        setSummary(null);
      }

      if (heroesResult.status === "fulfilled") {
        setHeroes(heroesResult.value);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, steamInput, setHeroes, setSummary]);
}
