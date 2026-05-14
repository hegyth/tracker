export const PLAYER_SUMMARY_QUERY = `
query PlayerSummary($steamAccountId: Long!) {
  player(steamAccountId: $steamAccountId) {
    matchCount
    winCount
    steamAccount {
      id
      name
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
