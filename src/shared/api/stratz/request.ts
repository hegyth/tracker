import {
  CONSTANTS_HEROES_QUERY,
  MATCH_DETAIL_QUERY,
  PLAYER_MATCHES_QUERY,
  PLAYER_SUMMARY_QUERY,
} from "./queries";
import type {
  StratzConstantsHeroesData,
  StratzMatchDetail,
  StratzMatchDetailData,
  StratzPlayerMatchesData,
  StratzPlayerRecentMatch,
  StratzPlayerSummaryData,
} from "./types";
import { toStratzLongVariable } from "@/shared/lib/stratz-long-variable";

type StratzGraphqlResult =
  | { readonly ok: true; readonly data: unknown }
  | { readonly ok: false; readonly message: string };

export async function stratzGraphql<T>(
  query: string,
  variables: Record<string, unknown> | undefined,
  token: string,
): Promise<T> {
  const result = (await window.electronAPI.stratzGraphql({
    query,
    variables,
    token,
  })) as StratzGraphqlResult;

  if (!result.ok) {
    throw new Error(result.message);
  }

  return result.data as T;
}

export async function fetchPlayerSummary(
  steamAccountId: number,
  token: string,
): Promise<StratzPlayerSummaryData> {
  return stratzGraphql<StratzPlayerSummaryData>(PLAYER_SUMMARY_QUERY, {
    steamAccountId,
  }, token);
}

export async function fetchPlayerMatches(
  steamAccountId: number,
  token: string,
  request: Record<string, unknown>,
): Promise<readonly StratzPlayerRecentMatch[]> {
  const data = await stratzGraphql<StratzPlayerMatchesData>(
    PLAYER_MATCHES_QUERY,
    { steamAccountId, request },
    token,
  );
  return data.player?.matches ?? [];
}

export async function fetchMatchDetail(
  matchId: number | string,
  token: string,
): Promise<StratzMatchDetail | null> {
  const id = toStratzLongVariable(matchId);
  const data = await stratzGraphql<StratzMatchDetailData>(
    MATCH_DETAIL_QUERY,
    { matchId: id },
    token,
  );
  return data.match ?? null;
}

export async function fetchConstantsHeroes(
  token: string,
): Promise<StratzConstantsHeroesData> {
  return stratzGraphql<StratzConstantsHeroesData>(
    CONSTANTS_HEROES_QUERY,
    {},
    token,
  );
}
