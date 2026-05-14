import { useMemo } from "react";
import { useLocation } from "react-router-dom";

import { useStratzSettingsStore } from "@/entities/stratz-settings";
import { ROUTE_TITLES } from "@/shared/config/routes";

import styles from "./AppTopBar.module.scss";

export function AppTopBar() {
  const location = useLocation();
  const token = useStratzSettingsStore((s) => s.stratzToken.trim());

  const title = useMemo(() => {
    const p = location.pathname;
    if (ROUTE_TITLES[p]) {
      return ROUTE_TITLES[p];
    }
    if (/^\/matches\/\d+$/.test(p)) {
      return "Match";
    }
    return "Tracker";
  }, [location.pathname]);

  return (
    <header className={styles.root}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.meta}>
        <span
          className={styles.api}
          data-online={token ? "true" : "false"}
          title={token ? "STRATZ token задан" : "STRATZ token не задан"}
        >
          <span className={styles.apiDot} />
          {token ? "API" : "API"}
        </span>
        <span className={styles.apiHint}>
          {token ? "готов" : "настройте в Settings"}
        </span>
      </div>
    </header>
  );
}
