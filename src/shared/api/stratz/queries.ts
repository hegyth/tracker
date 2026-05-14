/** Полный набор полей `player` / `steamAccount` по схеме STRATZ (StratzModels). */
export const PLAYER_SUMMARY_QUERY = `
query PlayerSummary($steamAccountId: Long!) {
  player(steamAccountId: $steamAccountId) {
    matchCount
    winCount
    firstMatchDate
    lastMatchDate
    steamAccount {
      id
      name
      profileUri
      avatar
      isDotaPlusSubscriber
      dotaAccountLevel
      isAnonymous
      seasonRank
      seasonLeaderboardRank
      seasonLeaderboardDivisionId
      proSteamAccount {
        name
        realName
      }
    }
  }
}
`;

/** История матчей: `request` = `PlayerMatchesRequestType` в схеме STRATZ. */
export const PLAYER_MATCHES_QUERY = `
query PlayerMatches($steamAccountId: Long!, $request: PlayerMatchesRequestType!) {
  player(steamAccountId: $steamAccountId) {
    matches(request: $request) {
      id
      startDateTime
      durationSeconds
      gameMode
      lobbyType
      regionId
      rank
      bracket
      players(steamAccountId: $steamAccountId) {
        heroId
        isVictory
        kills
        deaths
        assists
        isRadiant
      }
    }
  }
}
`;

/** Карточка матча (корень STRATZ — поле `match`, как на stratz.com/matches/:id). */
export const MATCH_DETAIL_QUERY = `
query MatchDetail($matchId: Long!) {
  match(id: $matchId) {
    id
    didRadiantWin
    durationSeconds
    startDateTime
    endDateTime
    gameMode
    lobbyType
    leagueId
    rank
    firstBloodTime
    numHumanPlayers
    towerStatusRadiant
    towerStatusDire
    league {
      id
      name
      displayName
    }
    pickBans {
      isPick
      heroId
      order
      isRadiant
      bannedHeroId
      wasBannedSuccessfully
    }
    players {
      playerSlot
      isRadiant
      isVictory
      steamAccount {
        id
        name
        avatar
        profileUri
      }
      hero {
        id
        name
        displayName
        shortName
      }
      heroId
      kills
      deaths
      assists
      numLastHits
      goldPerMinute
      networth
      level
      imp
      heroDamage
      heroHealing
    }
  }
}
`;

export const CONSTANTS_HEROES_QUERY = `
query ConstantsHeroes {
  constants {
    heroes {
      id
      name
      displayName
    }
  }
}
`;
