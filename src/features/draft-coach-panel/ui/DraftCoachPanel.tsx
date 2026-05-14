import { useEffect, useMemo, useState } from "react";

import {
  parseGsiDotaPayload,
  useDraftGsiStore,
} from "@/entities/dota-draft";
import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { buildNeutralHeroSuggestions } from "@/features/draft-suggestions";
import { GSI_PORT } from "@/shared/config/gsi";
import type { HeroCatalogEntry } from "@/shared/lib/build-hero-catalog";
import { HeroAvatar } from "@/shared/ui/HeroAvatar";
import { Text } from "@/shared/ui/Text";

import styles from "./DraftCoachPanel.module.scss";

export function DraftCoachPanel() {
  const raw = useDraftGsiStore((s) => s.raw);
  const receivedAt = useDraftGsiStore((s) => s.receivedAt);
  const heroesById = useHeroCatalogStore((s) => s.heroesById);

  const [gsiMeta, setGsiMeta] = useState<{
    readonly host: string;
    readonly port: number;
  } | null>(null);

  useEffect(() => {
    void window.electronAPI.getGsiStatus().then(setGsiMeta);
  }, []);

  const parsed = useMemo(() => parseGsiDotaPayload(raw), [raw]);

  const suggestions = useMemo(() => {
    if (!parsed || Object.keys(heroesById).length === 0) {
      return [];
    }
    return buildNeutralHeroSuggestions({
      heroesById,
      draft: parsed,
      take: 8,
    });
  }, [heroesById, parsed]);

  const heroCount = Object.keys(heroesById).length;

  return (
    <section className={styles.root}>
      <div className={styles.head}>
        <Text as="h2" variant="title" className={styles.title}>
          Live draft
        </Text>
        <Text as="p" variant="muted" className={styles.lead}>
          GSI{" "}
          {gsiMeta
            ? `http://${gsiMeta.host}:${gsiMeta.port}/`
            : "…"}{" "}
          · порт по умолчанию {GSI_PORT}
        </Text>
      </div>

      <div className={styles.metaRow}>
        <span className={styles.pill}>
          Каталог: {heroCount ? `${heroCount} героев` : "не загружен"}
        </span>
        <span className={styles.pill}>
          GSI:{" "}
          {receivedAt
            ? new Date(receivedAt).toLocaleTimeString("ru-RU")
            : "нет данных"}
        </span>
      </div>

      {parsed ? (
        <div className={styles.board}>
          <div className={styles.mapRow}>
            <span className={styles.mapName}>{parsed.mapName ?? "—"}</span>
            <span className={styles.gameState}>
              {parsed.gameState ?? "—"}
            </span>
          </div>
          <div className={styles.teams}>
            <TeamColumn
              label="Team 2"
              accent="radiant"
              picks={parsed.team2Picks}
              bans={parsed.team2Bans}
              heroesById={heroesById}
            />
            <TeamColumn
              label="Team 3"
              accent="dire"
              picks={parsed.team3Picks}
              bans={parsed.team3Bans}
              heroesById={heroesById}
            />
          </div>
        </div>
      ) : null}

      <div className={styles.suggestions}>
        <Text as="h3" variant="title" className={styles.subTitle}>
          Подсказки для пика
        </Text>
        <Text as="p" variant="muted" className={styles.sHint}>
          MVP: свободные герои (после загрузки каталога и GSI).
        </Text>
        <ol className={styles.sList}>
          {suggestions.map((h, idx) => (
            <li key={h.id} className={styles.sItem}>
              <span className={styles.sRank}>{idx + 1}</span>
              <HeroAvatar
                src={heroesById[h.id]?.portraitUrl ?? ""}
                name={h.label}
                size="sm"
              />
              <div className={styles.sText}>
                <span className={styles.sName}>{h.label}</span>
                <span className={styles.sId}>id {h.id}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

type TeamColumnProps = {
  readonly label: string;
  readonly accent: "radiant" | "dire";
  readonly picks: readonly number[];
  readonly bans: readonly number[];
  readonly heroesById: Record<number, HeroCatalogEntry>;
};

function TeamColumn({
  label,
  accent,
  picks,
  bans,
  heroesById,
}: TeamColumnProps) {
  return (
    <div className={`${styles.team} ${styles[`team_${accent}`]}`}>
      <span className={styles.teamLabel}>{label}</span>
      <div className={styles.pickRow}>
        {picks.map((id) => (
          <div key={`p-${id}`} className={styles.pickCell}>
            <HeroAvatar
              src={heroesById[id]?.portraitUrl ?? ""}
              name={heroesById[id]?.name ?? `#${id}`}
              size="md"
            />
            <span className={styles.pickName}>
              {heroesById[id]?.name ?? `#${id}`}
            </span>
          </div>
        ))}
      </div>
      {bans.length > 0 ? (
        <div className={styles.banRow}>
          {bans.map((id) => (
            <span key={`b-${id}`} className={styles.banChip}>
              {heroesById[id]?.name ?? id}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
