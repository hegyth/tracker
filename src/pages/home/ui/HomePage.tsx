import { DraftCoachPanel } from "@/features/draft-coach-panel";
import { useGsiIngest } from "@/features/gsi-ingest";
import { StratzPanel } from "@/features/stratz-panel";
import { GSI_PORT } from "@/shared/config/gsi";
import { Text } from "@/shared/ui/Text";

import styles from "./HomePage.module.scss";

export function HomePage() {
  useGsiIngest();

  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <Text as="h1" variant="title">
          Tracker · Dota 2
        </Text>
        <Text as="p" variant="muted">
          STRATZ GraphQL через main-процесс · GSI драфт на порту {GSI_PORT}
        </Text>
      </header>

      <div className={styles.grid}>
        <StratzPanel />
        <DraftCoachPanel />
      </div>

      <section className={styles.panel}>
        <Text as="p" variant="caption" className={styles.hint}>
          Платформа: {window.electronAPI.platform}
        </Text>
      </section>
    </main>
  );
}
