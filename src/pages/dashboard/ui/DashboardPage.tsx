import { NavLink } from "react-router-dom";

import { useHeroCatalogStore } from "@/entities/hero-catalog";
import { usePlayerProfileStore } from "@/entities/player-profile";
import { ROUTES } from "@/shared/config/routes";
import { PlayerProfilePanel } from "@/widgets/player-profile-panel";

import styles from "./DashboardPage.module.scss";

export function DashboardPage() {
  const profile = usePlayerProfileStore((s) => s.summary);
  const summary = profile?.player;
  const heroCount = useHeroCatalogStore(
    (s) => Object.keys(s.heroesById).length,
  );

  const wins = summary?.winCount ?? 0;
  const matches = summary?.matchCount ?? 0;
  const losses = Math.max(0, matches - wins);
  const wr = matches > 0 ? Math.round((wins / matches) * 1000) / 10 : 0;

  return (
    <div className={styles.root}>
      <section className={styles.hero}>
        <div className={styles.ringWrap}>
          <div className={styles.ring} style={{ "--p": wr } as React.CSSProperties}>
            <span className={styles.ringLabel}>{wr}%</span>
            <span className={styles.ringSub}>винрейт</span>
          </div>
        </div>
        <div className={styles.identity}>
          {summary?.steamAccount?.avatar ? (
            <img
              className={styles.avatarThumb}
              src={summary.steamAccount.avatar}
              alt=""
              width={48}
              height={48}
              referrerPolicy="no-referrer"
            />
          ) : null}
          <h2 className={styles.name}>
            {summary?.steamAccount?.name ?? "Профиль не загружен"}
          </h2>
          <p className={styles.meta}>
            {matches > 0
              ? `${matches} матчей · ${wins} побед · ${losses} поражений`
              : "Откройте Settings и загрузите профиль STRATZ"}
          </p>
          <div className={styles.quick}>
            <NavLink className={styles.cta} to={ROUTES.settings}>
              Настройки API
            </NavLink>
            <NavLink className={styles.ctaSecondary} to={ROUTES.coach}>
              Драфт и подсказки
            </NavLink>
          </div>
        </div>
      </section>

      <section className={styles.tiles}>
        <div className={styles.tile}>
          <span className={styles.tileValue}>{matches}</span>
          <span className={styles.tileLabel}>Матчей</span>
        </div>
        <div className={styles.tile}>
          <span className={styles.tileValue}>{wins}</span>
          <span className={styles.tileLabel}>Побед</span>
        </div>
        <div className={styles.tile}>
          <span className={styles.tileValue}>{losses}</span>
          <span className={styles.tileLabel}>Поражений</span>
        </div>
        <div className={styles.tile}>
          <span className={styles.tileValue}>{heroCount}</span>
          <span className={styles.tileLabel}>Героев в каталоге</span>
        </div>
      </section>

      <PlayerProfilePanel data={profile} />
    </div>
  );
}
