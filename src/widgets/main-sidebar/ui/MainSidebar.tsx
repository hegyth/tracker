import { NavLink } from "react-router-dom";

import { ROUTES } from "@/shared/config/routes";

import styles from "./MainSidebar.module.scss";

const ITEMS: ReadonlyArray<{
  readonly to: string;
  readonly label: string;
  readonly end?: boolean;
}> = [
  { to: ROUTES.dashboard, label: "Dashboard", end: true },
  { to: ROUTES.heroes, label: "Heroes" },
  { to: ROUTES.matches, label: "Matches" },
  { to: ROUTES.trends, label: "Trends" },
  { to: ROUTES.drafts, label: "Drafts" },
  { to: ROUTES.coach, label: "Coach" },
  { to: ROUTES.stats, label: "Stats" },
  { to: ROUTES.replays, label: "Replays" },
  { to: ROUTES.settings, label: "Settings" },
];

export function MainSidebar() {
  return (
    <aside className={styles.root} aria-label="Основная навигация">
      <div className={styles.brand}>T</div>
      <nav className={styles.nav}>
        {ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [styles.link, isActive ? styles.linkActive : ""].join(" ")
            }
            title={item.label}
          >
            <span className={styles.dot} />
            <span className={styles.label}>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
