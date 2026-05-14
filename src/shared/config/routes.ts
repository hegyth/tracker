export const ROUTES = {
  dashboard: "/",
  heroes: "/heroes",
  matches: "/matches",
  trends: "/trends",
  drafts: "/drafts",
  coach: "/coach",
  stats: "/stats",
  replays: "/replays",
  settings: "/settings",
} as const;

/** Путь к карточке матча внутри приложения (`#/matches/:id`). */
export function matchDetailPath(matchId: string | number): string {
  return `/matches/${matchId}`;
}

export const ROUTE_TITLES: Record<string, string> = {
  "/": "Command Center",
  "/heroes": "Heroes",
  "/matches": "Matches",
  "/trends": "Trends",
  "/drafts": "Draft history",
  "/coach": "Pick coach",
  "/stats": "Advanced stats",
  "/replays": "Replays",
  "/settings": "Settings",
};
