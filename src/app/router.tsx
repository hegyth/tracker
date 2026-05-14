import { HashRouter, Navigate, Route, Routes } from "react-router-dom";

import { MainLayout } from "@/app/layouts/MainLayout";
import { CoachPage } from "@/pages/coach";
import { DashboardPage } from "@/pages/dashboard";
import { DraftsPage } from "@/pages/drafts";
import { HeroesPage } from "@/pages/heroes";
import { MatchDetailPage, MatchesPage } from "@/pages/matches";
import { ReplaysPage } from "@/pages/replays";
import { SettingsPage } from "@/pages/settings";
import { StatsPage } from "@/pages/stats";
import { TrendsPage } from "@/pages/trends";
import { ROUTES } from "@/shared/config/routes";

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="heroes" element={<HeroesPage />} />
          <Route path="matches/:matchId" element={<MatchDetailPage />} />
          <Route path="matches" element={<MatchesPage />} />
          <Route path="trends" element={<TrendsPage />} />
          <Route path="drafts" element={<DraftsPage />} />
          <Route path="coach" element={<CoachPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="replays" element={<ReplaysPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
