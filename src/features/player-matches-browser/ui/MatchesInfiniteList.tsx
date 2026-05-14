import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { useHeroCatalogStore } from "@/entities/hero-catalog";
import type { StratzPlayerRecentMatch } from "@/shared/api/stratz/types";
import { matchDetailPath } from "@/shared/config/routes";
import { formatDurationSeconds } from "@/shared/lib/format-duration-seconds";
import { formatStratzTimestamp } from "@/shared/lib/format-stratz-timestamp";

import styles from "./MatchesInfiniteList.module.scss";

function formatEnumLabel(raw: string | null | undefined): string {
  if (raw === null || raw === undefined || raw === "") {
    return "—";
  }
  return raw.replace(/_/g, " ").toLowerCase();
}

type Props = {
  readonly rows: readonly StratzPlayerRecentMatch[];
  readonly loading: boolean;
  readonly loadingMore: boolean;
  readonly hasMore: boolean;
  readonly error: string | null;
  readonly onLoadMore: () => void;
};

export function MatchesInfiniteList(props: Props) {
  const navigate = useNavigate();
  const heroesById = useHeroCatalogStore((s) => s.heroesById);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target) {
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        if (hit) {
          props.onLoadMore();
        }
      },
      { root, rootMargin: "240px", threshold: 0 },
    );
    io.observe(target);
    return () => {
      io.disconnect();
    };
  }, [props.onLoadMore, props.hasMore]);

  return (
    <div className={styles.wrap}>
      {props.error ? <p className={styles.error}>{props.error}</p> : null}
      <div ref={scrollRef} className={styles.scroll}>
        {props.loading && props.rows.length === 0 ? (
          <p className={styles.muted}>Загрузка…</p>
        ) : null}
        {!props.loading && props.rows.length === 0 && !props.error ? (
          <p className={styles.muted}>Матчей нет (или профиль недоступен).</p>
        ) : null}
        {props.rows.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Дата</th>
                <th className={styles.th}>Исход</th>
                <th className={styles.th}>Сторона</th>
                <th className={styles.th}>K/D/A</th>
                <th className={styles.th}>Длит.</th>
                <th className={styles.th}>Режим</th>
                <th className={styles.th}>Лобби</th>
                <th className={styles.th}>Регион</th>
                <th className={styles.th}>Rank</th>
                <th className={styles.th}>Bracket</th>
                <th className={styles.th}>Герой</th>
                <th className={styles.th}>ID</th>
              </tr>
            </thead>
            <tbody>
              {props.rows.map((m) => {
                const slot = m.players?.[0];
                const heroId = slot?.heroId ?? null;
                const heroLabel =
                  heroId != null
                    ? (heroesById[heroId]?.name ?? `Герой #${heroId}`)
                    : "—";
                const outcome =
                  slot?.isVictory === true
                    ? "win"
                    : slot?.isVictory === false
                      ? "loss"
                      : "unknown";
                const side =
                  slot?.isRadiant === true
                    ? "Radiant"
                    : slot?.isRadiant === false
                      ? "Dire"
                      : "—";
                const kda =
                  slot != null
                    ? `${slot.kills ?? 0} / ${slot.deaths ?? 0} / ${slot.assists ?? 0}`
                    : "—";

                const go = () => {
                  navigate(matchDetailPath(m.id));
                };

                return (
                  <tr
                    key={String(m.id)}
                    className={styles.clickRow}
                    tabIndex={0}
                    role="link"
                    title="Открыть карточку матча"
                    onClick={go}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        go();
                      }
                    }}
                  >
                    <td className={styles.td}>
                      {formatStratzTimestamp(m.startDateTime)}
                    </td>
                    <td className={styles.td}>
                      <span
                        className={
                          outcome === "win"
                            ? styles.win
                            : outcome === "loss"
                              ? styles.loss
                              : styles.unknown
                        }
                      >
                        {outcome === "win"
                          ? "Победа"
                          : outcome === "loss"
                            ? "Поражение"
                            : "—"}
                      </span>
                    </td>
                    <td className={styles.td}>{side}</td>
                    <td className={`${styles.td} ${styles.mono}`}>{kda}</td>
                    <td className={`${styles.td} ${styles.mono}`}>
                      {formatDurationSeconds(m.durationSeconds)}
                    </td>
                    <td className={styles.td}>{formatEnumLabel(m.gameMode)}</td>
                    <td className={styles.td}>{formatEnumLabel(m.lobbyType)}</td>
                    <td className={`${styles.td} ${styles.mono}`}>
                      {m.regionId ?? "—"}
                    </td>
                    <td className={`${styles.td} ${styles.mono}`}>
                      {m.rank ?? "—"}
                    </td>
                    <td className={`${styles.td} ${styles.mono}`}>
                      {m.bracket ?? "—"}
                    </td>
                    <td className={styles.td}>{heroLabel}</td>
                    <td className={`${styles.td} ${styles.mono}`}>
                      {String(m.id)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
        <div ref={sentinelRef} className={styles.sentinel} aria-hidden />
        {props.loadingMore ? (
          <p className={styles.muted}>Подгрузка…</p>
        ) : null}
        {!props.hasMore && props.rows.length > 0 ? (
          <p className={styles.muted}>Больше матчей в этой выборке нет.</p>
        ) : null}
      </div>
    </div>
  );
}
