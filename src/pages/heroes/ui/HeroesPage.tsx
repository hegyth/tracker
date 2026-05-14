import { useMemo, useState } from "react";

import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { HeroAvatar } from "@/shared/ui/HeroAvatar";

import styles from "./HeroesPage.module.scss";

export function HeroesPage() {
  const heroesById = useHeroCatalogStore((s) => s.heroesById);
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const rows = Object.values(heroesById);
    const t = q.trim().toLowerCase();
    if (!t) {
      return rows.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    }
    return rows
      .filter((h) => h.name.toLowerCase().includes(t))
      .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }, [heroesById, q]);

  return (
    <div className={styles.root}>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          type="search"
          placeholder="Поиск героя…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
          }}
        />
        <span className={styles.count}>{list.length} героев</span>
      </div>
      {list.length === 0 ? (
        <p className={styles.empty}>
          Каталог пуст. Загрузите героев в разделе Settings (STRATZ +
          OpenDota CDN для портретов).
        </p>
      ) : (
        <ul className={styles.grid}>
          {list.map((h) => (
            <li key={h.id} className={styles.card}>
              <HeroAvatar src={h.portraitUrl} name={h.name} size="md" />
              <div className={styles.cardText}>
                <span className={styles.heroName}>{h.name}</span>
                <span className={styles.heroId}>id {h.id}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
