import { useCallback, useState } from "react";

import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { useStratzSettingsStore } from "@/entities/stratz-settings";
import { fetchConstantsHeroes, fetchPlayerSummary } from "@/shared/api/stratz/request";
import type { StratzPlayerSummaryData } from "@/shared/api/stratz/types";
import { parseSteamAccountId } from "@/shared/lib/steam-account-id";
import { Text } from "@/shared/ui/Text";

import styles from "./StratzPanel.module.scss";

export function StratzPanel() {
  const token = useStratzSettingsStore((s) => s.stratzToken);
  const steamInput = useStratzSettingsStore((s) => s.steamProfileInput);
  const setToken = useStratzSettingsStore((s) => s.setStratzToken);
  const setSteamInput = useStratzSettingsStore((s) => s.setSteamProfileInput);
  const setHeroes = useHeroCatalogStore((s) => s.setHeroes);

  const [profile, setProfile] = useState<StratzPlayerSummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onLoadProfile = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const id = parseSteamAccountId(steamInput);
      const data = await fetchPlayerSummary(id, token);
      setProfile(data);
    } catch (e) {
      setProfile(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [steamInput, token]);

  const onLoadHeroes = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const data = await fetchConstantsHeroes(token);
      const list = data.constants?.heroes ?? [];
      setHeroes(
        list.map((h) => ({
          id: h.id,
          name: h.displayName ?? h.name ?? `Hero ${h.id}`,
        })),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [setHeroes, token]);

  const p = profile?.player;

  return (
    <section className={styles.root}>
      <Text as="h2" variant="title" className={styles.title}>
        STRATZ
      </Text>
      <Text as="p" variant="muted" className={styles.lead}>
        Токен: stratz.com → раздел API / My Tokens. Steam: ID64, ссылка на
        профиль или account id.
      </Text>

      <label className={styles.field}>
        <span className={styles.label}>API token</span>
        <input
          className={styles.input}
          type="password"
          autoComplete="off"
          value={token}
          onChange={(e) => {
            setToken(e.target.value);
          }}
          placeholder="Bearer token"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Steam профиль</span>
        <input
          className={styles.input}
          type="text"
          value={steamInput}
          onChange={(e) => {
            setSteamInput(e.target.value);
          }}
          placeholder="76561198… или ссылка на профиль"
        />
      </label>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          disabled={busy || !token.trim()}
          onClick={() => {
            void onLoadProfile();
          }}
        >
          Загрузить профиль
        </button>
        <button
          type="button"
          className={styles.button}
          disabled={busy || !token.trim()}
          onClick={() => {
            void onLoadHeroes();
          }}
        >
          Загрузить героев
        </button>
      </div>

      {error ? (
        <Text as="p" variant="caption" className={styles.error}>
          {error}
        </Text>
      ) : null}

      {p ? (
        <div className={styles.profile}>
          <Text as="p" variant="body">
            {p.steamAccount?.name ?? "Игрок"}
          </Text>
          <Text as="p" variant="muted">
            Матчей: {p.matchCount} · Побед: {p.winCount}
          </Text>
        </div>
      ) : null}
    </section>
  );
}
