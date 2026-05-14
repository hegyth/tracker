import { useEffect, useMemo, useState } from "react";

import {
  parseGsiDotaPayload,
  useDraftGsiStore,
} from "@/entities/dota-draft";
import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { buildNeutralHeroSuggestions } from "@/features/draft-suggestions";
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
      <Text as="h2" variant="title" className={styles.title}>
        Драфт (GSI)
      </Text>
      <Text as="p" variant="muted" className={styles.lead}>
        Локальный сервер:{" "}
        {gsiMeta
          ? `http://${gsiMeta.host}:${gsiMeta.port}/`
          : "…"}{" "}
        — положите cfg в Dota 2 (см. `resources/gamestate_integration_tracker.cfg`).
      </Text>

      <div className={styles.row}>
        <Text as="p" variant="caption">
          Каталог героев STRATZ: {heroCount ? `${heroCount} шт.` : "не загружен"}
        </Text>
        <Text as="p" variant="caption">
          Последний GSI:{" "}
          {receivedAt
            ? new Date(receivedAt).toLocaleTimeString("ru-RU")
            : "нет данных"}
        </Text>
      </div>

      {parsed ? (
        <div className={styles.grid}>
          <div>
            <Text as="p" variant="body">
              Карта: {parsed.mapName ?? "—"}
            </Text>
            <Text as="p" variant="muted">
              Состояние: {parsed.gameState ?? "—"}
            </Text>
          </div>
          <div className={styles.columns}>
            <div>
              <Text as="p" variant="body">
                Team2 пики
              </Text>
              <ul className={styles.list}>
                {parsed.team2Picks.map((id) => (
                  <li key={`t2-${id}`}>{formatHero(heroesById, id)}</li>
                ))}
              </ul>
            </div>
            <div>
              <Text as="p" variant="body">
                Team3 пики
              </Text>
              <ul className={styles.list}>
                {parsed.team3Picks.map((id) => (
                  <li key={`t3-${id}`}>{formatHero(heroesById, id)}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      <div className={styles.suggestions}>
        <Text as="p" variant="body">
          Подсказки (MVP: свободные герои по алфавиту)
        </Text>
        <ol className={styles.ordered}>
          {suggestions.map((h) => (
            <li key={h.id}>
              {h.label}{" "}
              <span className={styles.id}>(id {h.id})</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function formatHero(heroesById: Record<number, string>, id: number): string {
  return heroesById[id] ?? `hero #${id}`;
}
