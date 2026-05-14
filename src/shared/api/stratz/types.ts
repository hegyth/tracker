/** Краткая строка матча из `player.matches` (STRATZ). */
export type StratzPlayerRecentMatch = {
  readonly id: number | string;
  readonly startDateTime: number | string | null;
  readonly durationSeconds: number | null;
  readonly gameMode: string | null;
  readonly lobbyType: string | null;
  readonly regionId: number | null;
  readonly rank: number | null;
  readonly bracket: number | null;
  readonly players: ReadonlyArray<{
    readonly heroId: number | null;
    readonly isVictory: boolean | null;
    readonly kills: number | null;
    readonly deaths: number | null;
    readonly assists: number | null;
    readonly isRadiant: boolean | null;
  }> | null;
};

/** Ответ `player.matches` (отдельный запрос). */
export type StratzPlayerMatchesData = {
  readonly player: {
    readonly matches: ReadonlyArray<StratzPlayerRecentMatch> | null;
  } | null;
};

/** Игрок в матче (`match.players`). */
export type StratzMatchDetailPlayer = {
  readonly playerSlot: number | null;
  readonly isRadiant: boolean | null;
  readonly isVictory: boolean | null;
  readonly steamAccount: {
    readonly id: number | string;
    readonly name: string | null;
    readonly avatar: string | null;
    readonly profileUri: string | null;
  } | null;
  readonly hero: {
    readonly id: number | null;
    readonly name: string | null;
    readonly displayName: string | null;
    readonly shortName: string | null;
  } | null;
  readonly heroId: number | null;
  readonly kills: number | null;
  readonly deaths: number | null;
  readonly assists: number | null;
  readonly numLastHits: number | null;
  readonly goldPerMinute: number | null;
  readonly networth: number | null;
  readonly level: number | null;
  readonly imp: number | null;
  readonly heroDamage: number | null;
  readonly heroHealing: number | null;
};

/** Пик/бан в матче. */
export type StratzMatchDetailPickBan = {
  readonly isPick: boolean | null;
  readonly heroId: number | null;
  readonly order: number | null;
  readonly isRadiant: boolean | null;
  readonly bannedHeroId: number | null;
  readonly wasBannedSuccessfully: boolean | null;
};

/** Полные данные матча (`match`). */
export type StratzMatchDetail = {
  readonly id: number | string;
  readonly didRadiantWin: boolean | null;
  readonly durationSeconds: number | null;
  readonly startDateTime: number | string | null;
  readonly endDateTime: number | string | null;
  readonly gameMode: string | null;
  readonly lobbyType: string | null;
  readonly leagueId: number | null;
  readonly rank: number | null;
  readonly firstBloodTime: number | null;
  readonly numHumanPlayers: number | null;
  readonly towerStatusRadiant: number | null;
  readonly towerStatusDire: number | null;
  readonly league: {
    readonly id: number;
    readonly name: string | null;
    readonly displayName: string | null;
  } | null;
  readonly pickBans: ReadonlyArray<StratzMatchDetailPickBan> | null;
  readonly players: ReadonlyArray<StratzMatchDetailPlayer> | null;
};

export type StratzMatchDetailData = {
  readonly match: StratzMatchDetail | null;
};

/** Профиль игрока STRATZ (`player` + вложенный `steamAccount`). */
export type StratzProSteamAccount = {
  readonly name: string | null;
  readonly realName: string | null;
} | null;

export type StratzSteamAccountProfile = {
  readonly id: number | string;
  readonly name: string | null;
  readonly profileUri: string | null;
  readonly avatar: string | null;
  readonly isDotaPlusSubscriber: boolean | null;
  readonly dotaAccountLevel: number | null;
  readonly isAnonymous: boolean | null;
  readonly seasonRank: number | null;
  readonly seasonLeaderboardRank: number | null;
  readonly seasonLeaderboardDivisionId: number | null;
  readonly proSteamAccount: StratzProSteamAccount;
} | null;

/** Ответ `player` для сводки / детального профиля. */
export type StratzPlayerSummaryData = {
  readonly player: {
    readonly matchCount: number;
    readonly winCount: number;
    readonly firstMatchDate: number | string | null;
    readonly lastMatchDate: number | string | null;
    readonly steamAccount: StratzSteamAccountProfile;
  } | null;
};

/** Справочник героев из `constants`. */
export type StratzConstantsHeroesData = {
  readonly constants: {
    readonly heroes: ReadonlyArray<{
      readonly id: number;
      readonly name: string | null;
      readonly displayName: string | null;
    }>;
  } | null;
};
