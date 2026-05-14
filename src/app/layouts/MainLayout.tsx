import { Outlet } from "react-router-dom";

import { useGsiIngest } from "@/features/gsi-ingest";
import { useStratzStartupLoad } from "@/features/stratz-startup-load";
import { AppTopBar } from "@/widgets/app-top-bar";
import { MainSidebar } from "@/widgets/main-sidebar";

import styles from "./MainLayout.module.scss";

export function MainLayout() {
  useGsiIngest();
  useStratzStartupLoad();

  return (
    <div className={styles.shell}>
      <MainSidebar />
      <div className={styles.column}>
        <AppTopBar />
        <main className={styles.outlet}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
