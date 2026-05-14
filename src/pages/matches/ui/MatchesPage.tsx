import { useMemo } from "react";
import { NavLink } from "react-router-dom";

import { MatchesInfiniteList, usePlayerMatchesInfinite } from "@/features/player-matches-browser";
import { useStratzSettingsStore } from "@/entities/stratz-settings";
import { ROUTES } from "@/shared/config/routes";
import { parseSteamAccountId } from "@/shared/lib/steam-account-id";

import styles from "./MatchesPage.module.scss";

export function MatchesPage() {
  const token = useStratzSettingsStore((s) => s.stratzToken);
  const steamInput = useStratzSettingsStore((s) => s.steamProfileInput);

  const parsed = useMemo(() => {
    if (!token.trim() || !steamInput.trim()) {
      return {
        steamAccountId: null as number | null,
        parseError: null as string | null,
      };
    }
    try {
      return {
        steamAccountId: parseSteamAccountId(steamInput),
        parseError: null as string | null,
      };
    } catch (e) {
      return {
        steamAccountId: null as number | null,
        parseError: e instanceof Error ? e.message : String(e),
      };
    }
  }, [steamInput, token]);

  const { rows, loading, loadingMore, error, hasMore, loadMore } =
    usePlayerMatchesInfinite(parsed.steamAccountId, token);

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <h1 className={styles.h1}>Matches</h1>
        <p className={styles.sub}>
          Список матчей из STRATZ для аккаунта из{" "}
          <NavLink className={styles.link} to={ROUTES.settings}>
            Settings
          </NavLink>
          . Нажмите на строку, чтобы открыть карточку матча.
        </p>
        {!token.trim() ? (
          <p className={styles.warn}>Укажите STRATZ API token в настройках.</p>
        ) : null}
        {token.trim() && !steamInput.trim() ? (
          <p className={styles.warn}>Укажите Steam профиль в настройках.</p>
        ) : null}
        {parsed.parseError ? (
          <p className={styles.warn}>{parsed.parseError}</p>
        ) : null}
      </header>

      <MatchesInfiniteList
        rows={rows}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        error={error}
        onLoadMore={loadMore}
      />
    </div>
  );
}
