import { useCallback, useState } from "react";

import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { usePlayerProfileStore } from "@/entities/player-profile";
import { useStratzSettingsStore } from "@/entities/stratz-settings";
import { fetchPlayerSummary } from "@/shared/api/stratz/request";
import { GSI_PORT } from "@/shared/config/gsi";
import { buildHeroCatalogFromApis } from "@/shared/lib/build-hero-catalog";
import { parseSteamAccountId } from "@/shared/lib/steam-account-id";
import { PlayerProfilePanel } from "@/widgets/player-profile-panel";

import styles from "./SettingsPage.module.scss";

export function SettingsPage() {
  const token = useStratzSettingsStore((s) => s.stratzToken);
  const steamInput = useStratzSettingsStore((s) => s.steamProfileInput);
  const setToken = useStratzSettingsStore((s) => s.setStratzToken);
  const setSteamInput = useStratzSettingsStore((s) => s.setSteamProfileInput);
  const setHeroes = useHeroCatalogStore((s) => s.setHeroes);
  const setSummary = usePlayerProfileStore((s) => s.setSummary);
  const profile = usePlayerProfileStore((s) => s.summary);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onLoadHeroes = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const entries = await buildHeroCatalogFromApis(token);
      setHeroes(entries);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [setHeroes, token]);

  const onLoadProfile = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      const id = parseSteamAccountId(steamInput);
      const data = await fetchPlayerSummary(id, token);
      setSummary(data);
    } catch (e) {
      setSummary(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [setSummary, steamInput, token]);

  return (
    <div className={styles.root}>
      <section className={styles.card}>
        <h2 className={styles.h2}>STRATZ API</h2>
        <p className={styles.lead}>
          Токен с stratz.com (My Tokens). Портреты героев подтягиваются с CDN
          OpenDota по id из STRATZ.
        </p>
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
            placeholder="76561198… или ссылка"
          />
        </label>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.btn}
            disabled={busy || !token.trim()}
            onClick={() => {
              void onLoadHeroes();
            }}
          >
            Загрузить героев
          </button>
          <button
            type="button"
            className={styles.btn}
            disabled={busy || !token.trim()}
            onClick={() => {
              void onLoadProfile();
            }}
          >
            Загрузить профиль
          </button>
        </div>
      </section>

      {profile?.player ? (
        <section className={styles.card}>
          <h2 className={styles.h2}>Загруженный профиль</h2>
          <PlayerProfilePanel data={profile} />
        </section>
      ) : null}

      <section className={styles.card}>
        <h2 className={styles.h2}>GSI</h2>
        <p className={styles.lead}>
          Локальный порт <strong>{GSI_PORT}</strong>. Файл примера:{" "}
          <code className={styles.code}>resources/gamestate_integration_tracker.cfg</code>
        </p>
      </section>

      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
