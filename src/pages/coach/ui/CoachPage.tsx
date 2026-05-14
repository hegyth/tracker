import { DraftCoachPanel } from "@/features/draft-coach-panel";

import styles from "./CoachPage.module.scss";

export function CoachPage() {
  return (
    <div className={styles.root}>
      <DraftCoachPanel />
    </div>
  );
}
