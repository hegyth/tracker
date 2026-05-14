import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useStratzSettingsStore } from "@/entities/stratz-settings";
import { type HeroCatalogEntry, useHeroCatalogStore } from "@/entities/hero-catalog";
import { openDotaPortraitUrl } from "@/shared/api/opendota/heroes";
import { fetchMatchDetail } from "@/shared/api/stratz/request";
import type {
  StratzMatchDetail,
  StratzMatchDetailPickBan,
  StratzMatchDetailPlayer,
} from "@/shared/api/stratz/types";
import { ROUTES } from "@/shared/config/routes";
import { formatDurationSeconds } from "@/shared/lib/format-duration-seconds";
import { formatStratzTimestamp } from "@/shared/lib/format-stratz-timestamp";
import { HeroAvatar } from "@/shared/ui/HeroAvatar";

import styles from "./MatchDetailPage.module.scss";

/** Вкладки как на stratz.com — открываем на сайте (в приложении только Overview). */
const STRATZ_MATCH_SUBTABS: readonly { readonly slug: string; readonly label: string }[] = [
  { slug: "scoreboard", label: "Scoreboard" },
  { slug: "builds", label: "Builds" },
  { slug: "summary", label: "Summary" },
  { slug: "timeline", label: "Timeline" },
  { slug: "abilities", label: "Abilities" },
  { slug: "lanes", label: "Lanes" },
  { slug: "log", label: "Log" },
  { slug: "graphs", label: "Graphs" },
  { slug: "performance", label: "Performance" },
  { slug: "playback", label: "Playback" },
];

function formatEnumLabel(raw: string | null | undefined): string {
  if (raw === null || raw === undefined || raw === "") {
    return "—";
  }
  return raw.replace(/_/g, " ").toLowerCase();
}

function fmtInt(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) {
    return "—";
  }
  return new Intl.NumberFormat("ru-RU").format(Math.round(n));
}

function heroPortraitUrl(
  heroId: number | null,
  stratzHero: StratzMatchDetailPlayer["hero"] | null,
  heroesById: Record<number, HeroCatalogEntry>,
): string {
  if (heroId === null) {
    return "";
  }
  const fromCatalog = heroesById[heroId]?.portraitUrl?.trim();
  if (fromCatalog) {
    return fromCatalog;
  }
  return openDotaPortraitUrl({
    id: heroId,
    img: null,
    name: stratzHero?.name ?? null,
    shortName: stratzHero?.shortName ?? null,
  });
}

function heroName(p: StratzMatchDetailPlayer): string {
  return (
    p.hero?.displayName ??
    p.hero?.name ??
    (p.heroId != null ? `Hero #${p.heroId}` : "—")
  );
}

function sumTeamKills(
  players: readonly StratzMatchDetailPlayer[] | null | undefined,
  radiant: boolean,
): number {
  if (!players) {
    return 0;
  }
  return players.reduce((acc, p) => {
    if (p.isRadiant !== radiant) {
      return acc;
    }
    return acc + (p.kills ?? 0);
  }, 0);
}

function sumTeamNetworth(
  players: readonly StratzMatchDetailPlayer[] | null | undefined,
  radiant: boolean,
): number {
  if (!players) {
    return 0;
  }
  return players.reduce((acc, p) => {
    if (p.isRadiant !== radiant) {
      return acc;
    }
    return acc + (p.networth ?? 0);
  }, 0);
}

function sortTeamSlots(
  players: readonly StratzMatchDetailPlayer[] | null | undefined,
  radiant: boolean,
): StratzMatchDetailPlayer[] {
  if (!players) {
    return [];
  }
  return players
    .filter((p) => p.isRadiant === radiant)
    .sort((a, b) => (a.playerSlot ?? 0) - (b.playerSlot ?? 0));
}

function pickBanHeroId(pb: StratzMatchDetailPickBan): number | null {
  return pb.heroId ?? pb.bannedHeroId ?? null;
}

export function MatchDetailPage() {
  const { matchId } = useParams<{ matchId: string }>();
  const token = useStratzSettingsStore((s) => s.stratzToken);
  const heroesById = useHeroCatalogStore((s) => s.heroesById);

  const [match, setMatch] = useState<StratzMatchDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const idValid = useMemo(() => {
    return Boolean(matchId && /^\d{6,20}$/.test(matchId));
  }, [matchId]);

  const load = useCallback(async () => {
    if (!matchId || !idValid || !token.trim()) {
      setMatch(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMatchDetail(matchId, token);
      setMatch(data);
      if (!data) {
        setError("Матч не найден (STRATZ вернул null).");
      }
    } catch (e) {
      setMatch(null);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [matchId, idValid, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const sortedPickBans = useMemo(() => {
    const list = match?.pickBans ?? [];
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [match?.pickBans]);

  const radiantPlayers = useMemo(
    () => sortTeamSlots(match?.players, true),
    [match?.players],
  );
  const direPlayers = useMemo(
    () => sortTeamSlots(match?.players, false),
    [match?.players],
  );

  const radiantKills = useMemo(
    () => sumTeamKills(match?.players, true),
    [match?.players],
  );
  const direKills = useMemo(
    () => sumTeamKills(match?.players, false),
    [match?.players],
  );

  const radiantNw = useMemo(
    () => sumTeamNetworth(match?.players, true),
    [match?.players],
  );
  const direNw = useMemo(
    () => sumTeamNetworth(match?.players, false),
    [match?.players],
  );

  const nwTotal = radiantNw + direNw;
  const radiantNwPct =
    nwTotal > 0 ? Math.round((radiantNw / nwTotal) * 1000) / 10 : 50;

  const stratzBaseUrl = matchId
    ? `https://stratz.com/matches/${encodeURIComponent(matchId)}`
    : "";

  const radiantWon = match?.didRadiantWin === true;

  return (
    <div className={styles.root}>
      <nav className={styles.breadcrumb}>
        <Link className={styles.crumb} to={ROUTES.matches}>
          ← Matches
        </Link>
      </nav>

      {!token.trim() ? (
        <p className={styles.warn}>
          Нужен STRATZ API token в{" "}
          <Link className={styles.link} to={ROUTES.settings}>
            Settings
          </Link>
          .
        </p>
      ) : null}

      {!idValid ? (
        <p className={styles.warn}>Некорректный id матча в URL.</p>
      ) : null}

      {loading ? <p className={styles.muted}>Загрузка…</p> : null}
      {error ? <p className={styles.error}>{error}</p> : null}

      {match && !loading ? (
        <>
          <div className={styles.tabs}>
            <span className={`${styles.tab} ${styles.tabActive}`}>
              Overview
            </span>
            {STRATZ_MATCH_SUBTABS.map((t) => (
              <a
                key={t.slug}
                className={styles.tab}
                href={`${stratzBaseUrl}/${t.slug}`}
                target="_blank"
                rel="noreferrer noopener"
              >
                {t.label}
              </a>
            ))}
            <a
              className={styles.tab}
              href={stratzBaseUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              На stratz.com ↗
            </a>
          </div>

          <section className={styles.scoreboard}>
            <div className={`${styles.teamPanel} ${styles.teamRadiant}`}>
              <div className={styles.teamTitle}>Radiant</div>
              <div
                className={
                  radiantWon ? styles.teamOutcomeWin : styles.teamOutcomeLoss
                }
              >
                {radiantWon ? "Won" : "Lost"}
              </div>
              <div className={styles.teamLetter}>
                {radiantWon ? "W" : "L"}
              </div>
              <div className={styles.teamKills}>{radiantKills}</div>
            </div>

            <div className={styles.centerColumn}>
              <div className={styles.vs}>vs</div>
              <div className={styles.duration}>
                {formatDurationSeconds(match.durationSeconds)}
              </div>
              <div className={styles.matchIdMono}>{String(match.id)}</div>
            </div>

            <div className={`${styles.teamPanel} ${styles.teamDire}`}>
              <div className={styles.teamTitle}>Dire</div>
              <div
                className={
                  radiantWon ? styles.teamOutcomeLoss : styles.teamOutcomeWin
                }
              >
                {radiantWon ? "Lost" : "Won"}
              </div>
              <div className={styles.teamLetter}>
                {radiantWon ? "L" : "W"}
              </div>
              <div className={styles.teamKills}>{direKills}</div>
            </div>
          </section>

          <p className={styles.metaStrip}>
            <span>{formatEnumLabel(match.lobbyType)}</span>
            <span className={styles.metaSep}> / </span>
            <span>{formatEnumLabel(match.gameMode)}</span>
            {match.rank != null ? (
              <>
                <span className={styles.metaSep}> · </span>
                <span>rank {match.rank}</span>
              </>
            ) : null}
            <span className={styles.metaSep}> · </span>
            <span>{formatStratzTimestamp(match.startDateTime)}</span>
          </p>

          {match.league ? (
            <p className={styles.leagueLine}>
              {match.league.displayName ?? match.league.name}
            </p>
          ) : null}

          <section className={styles.section}>
            <h2 className={styles.h2}>Net worth</h2>
            <div className={styles.nwBar}>
              <div
                className={styles.nwFillRadiant}
                style={{ width: `${radiantNwPct}%` }}
              />
              <div
                className={styles.nwFillDire}
                style={{ width: `${100 - radiantNwPct}%` }}
              />
            </div>
            <div className={styles.nwLabels}>
              <span>Radiant {fmtInt(radiantNw)}</span>
              <span>Dire {fmtInt(direNw)}</span>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.h2}>Matchup</h2>
            <div className={styles.matchup}>
              <div className={styles.matchupCol}>
                {radiantPlayers.map((p, idx) => (
                  <PlayerCard
                    key={`r-${p.playerSlot ?? idx}`}
                    heroesById={heroesById}
                    player={p}
                  />
                ))}
              </div>
              <div className={styles.matchupVs}>vs</div>
              <div className={styles.matchupCol}>
                {direPlayers.map((p, idx) => (
                  <PlayerCard
                    key={`d-${p.playerSlot ?? idx}`}
                    heroesById={heroesById}
                    player={p}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.h2}>Draft</h2>
            {sortedPickBans.length === 0 ? (
              <p className={styles.muted}>Нет данных pick/ban.</p>
            ) : (
              <div className={styles.draftRow}>
                {sortedPickBans.map((pb, idx) => {
                  const hid = pickBanHeroId(pb);
                  const name =
                    hid != null
                      ? (heroesById[hid]?.name ?? `Hero ${hid}`)
                      : pb.isPick
                        ? "Pick"
                        : "Ban";
                  return (
                    <div
                      key={`${pb.order ?? idx}-${idx}`}
                      className={
                        pb.isPick === true
                          ? styles.draftPick
                          : styles.draftBan
                      }
                      title={`#${pb.order ?? idx} ${pb.isPick ? "pick" : "ban"}`}
                    >
                      <HeroAvatar
                        src={heroPortraitUrl(hid, null, heroesById)}
                        name={name}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <h2 className={styles.h2}>Kill breakdown / damage</h2>
            <div className={styles.breakdown}>
              <div>
                <h3 className={styles.h3}>Radiant</h3>
                <ul className={styles.statList}>
                  {[...radiantPlayers]
                    .sort(
                      (a, b) =>
                        (b.heroDamage ?? 0) - (a.heroDamage ?? 0),
                    )
                    .map((p, idx) => (
                      <li key={`rk-${p.playerSlot ?? idx}`}>
                        <span className={styles.statName}>
                          {p.steamAccount?.name ?? "—"}
                        </span>
                        <span className={styles.statNums}>
                          {p.kills ?? 0} kills · {fmtInt(p.heroDamage)} dmg
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
              <div>
                <h3 className={styles.h3}>Dire</h3>
                <ul className={styles.statList}>
                  {[...direPlayers]
                    .sort(
                      (a, b) =>
                        (b.heroDamage ?? 0) - (a.heroDamage ?? 0),
                    )
                    .map((p, idx) => (
                      <li key={`dk-${p.playerSlot ?? idx}`}>
                        <span className={styles.statName}>
                          {p.steamAccount?.name ?? "—"}
                        </span>
                        <span className={styles.statNums}>
                          {p.kills ?? 0} kills · {fmtInt(p.heroDamage)} dmg
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </section>

          <section className={styles.sectionMuted}>
            <h2 className={styles.h2}>Игроки (таблица)</h2>
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>#</th>
                    <th className={styles.th}>Игрок</th>
                    <th className={styles.th}>Герой</th>
                    <th className={styles.th}>LV</th>
                    <th className={styles.th}>K/D/A</th>
                    <th className={styles.th}>LH</th>
                    <th className={styles.th}>GPM</th>
                    <th className={styles.th}>NW</th>
                    <th className={styles.th}>IMP</th>
                    <th className={styles.th}>DMG</th>
                    <th className={styles.th}>Heal</th>
                  </tr>
                </thead>
                <tbody>
                  {[...radiantPlayers, ...direPlayers].map((p, idx) => {
                    const profile = p.steamAccount?.profileUri;
                    const kda = `${p.kills ?? 0}/${p.deaths ?? 0}/${p.assists ?? 0}`;
                    return (
                      <tr key={`t-${p.playerSlot ?? idx}`}>
                        <td className={styles.td}>{p.playerSlot ?? "—"}</td>
                        <td className={styles.td}>
                          <div className={styles.playerCell}>
                            {p.steamAccount?.avatar ? (
                              <img
                                className={styles.avatarSm}
                                src={p.steamAccount.avatar}
                                alt=""
                                width={28}
                                height={28}
                                referrerPolicy="no-referrer"
                              />
                            ) : null}
                            <div>
                              {profile ? (
                                <a
                                  className={styles.link}
                                  href={profile}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                >
                                  {p.steamAccount?.name ?? "—"}
                                </a>
                              ) : (
                                <span>{p.steamAccount?.name ?? "—"}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className={styles.td}>{heroName(p)}</td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {p.level ?? "—"}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {kda}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {p.numLastHits ?? "—"}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {p.goldPerMinute ?? "—"}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {fmtInt(p.networth)}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {p.imp ?? "—"}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {fmtInt(p.heroDamage)}
                        </td>
                        <td className={`${styles.td} ${styles.mono}`}>
                          {fmtInt(p.heroHealing)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

function PlayerCard(props: {
  readonly heroesById: Record<number, HeroCatalogEntry>;
  readonly player: StratzMatchDetailPlayer;
}) {
  const p = props.player;
  const hid = p.heroId;
  const profile = p.steamAccount?.profileUri;
  const kda = `${p.kills ?? 0} / ${p.deaths ?? 0} / ${p.assists ?? 0}`;

  return (
    <div className={styles.playerCard}>
      <div className={styles.playerCardTop}>
        <HeroAvatar
          src={heroPortraitUrl(hid, p.hero, props.heroesById)}
          name={heroName(p)}
          size="md"
        />
        <div className={styles.playerCardMeta}>
          {p.imp != null ? (
            <span className={styles.impBadge}>{p.imp}</span>
          ) : null}
          <div className={styles.kdaLarge}>{kda}</div>
          <div className={styles.dmgLarge}>{fmtInt(p.heroDamage)}</div>
        </div>
      </div>
      <div className={styles.playerCardName}>
        {profile ? (
          <a
            className={styles.link}
            href={profile}
            target="_blank"
            rel="noreferrer noopener"
          >
            {p.steamAccount?.name ?? "—"}
          </a>
        ) : (
          <span>{p.steamAccount?.name ?? "—"}</span>
        )}
      </div>
      <div className={styles.heroTitle}>{heroName(p)}</div>
    </div>
  );
}
