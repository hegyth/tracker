type DraftTeam = Record<string, unknown>;

function readHeroId(value: unknown): number | null {
  if (typeof value === "number" && value > 0) {
    return value;
  }
  if (typeof value === "string") {
    const n = Number(value);
    if (Number.isFinite(n) && n > 0) {
      return n;
    }
  }
  return null;
}

function collectSlotIds(team: DraftTeam | undefined, slot: "pick" | "ban"): number[] {
  if (!team) {
    return [];
  }
  const prefix = slot === "pick" ? "pick" : "ban";
  const ids: number[] = [];
  for (const [key, value] of Object.entries(team)) {
    const match = new RegExp(`^${prefix}(\\d+)_id$`).exec(key);
    if (!match) {
      continue;
    }
    const id = readHeroId(value);
    if (id !== null) {
      ids.push(id);
    }
  }
  return ids;
}

/**
 * Данные драфта из GSI. `team2` / `team3` — слоты Valve; обычно team2 =
 * Radiant, team3 = Dire, но на UI помечаем нейтрально.
 */
export type ParsedGsiDraft = {
  readonly team2Picks: readonly number[];
  readonly team3Picks: readonly number[];
  readonly team2Bans: readonly number[];
  readonly team3Bans: readonly number[];
  readonly mapName: string | null;
  readonly gameState: string | null;
};

export function parseGsiDotaPayload(raw: unknown): ParsedGsiDraft | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const root = raw as Record<string, unknown>;
  const draft = root.draft as Record<string, DraftTeam> | undefined;
  const map = root.map as Record<string, unknown> | undefined;

  if (!draft) {
    return {
      team2Picks: [],
      team3Picks: [],
      team2Bans: [],
      team3Bans: [],
      mapName: typeof map?.name === "string" ? map.name : null,
      gameState:
        typeof map?.game_state === "string" ? map.game_state : null,
    };
  }

  const team2 = draft.team2;
  const team3 = draft.team3;

  return {
    team2Picks: collectSlotIds(team2, "pick"),
    team3Picks: collectSlotIds(team3, "pick"),
    team2Bans: collectSlotIds(team2, "ban"),
    team3Bans: collectSlotIds(team3, "ban"),
    mapName: typeof map?.name === "string" ? map.name : null,
    gameState:
      typeof map?.game_state === "string" ? map.game_state : null,
  };
}

export function mergeReservedHeroIds(parsed: ParsedGsiDraft): Set<number> {
  const set = new Set<number>();
  for (const id of [
    ...parsed.team2Picks,
    ...parsed.team3Picks,
    ...parsed.team2Bans,
    ...parsed.team3Bans,
  ]) {
    set.add(id);
  }
  return set;
}
