import { CONSTANTS_HEROES_QUERY, PLAYER_SUMMARY_QUERY } from "./queries";
import type {
  StratzConstantsHeroesData,
  StratzPlayerSummaryData,
} from "./types";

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

export async function fetchConstantsHeroes(
  token: string,
): Promise<StratzConstantsHeroesData> {
  return stratzGraphql<StratzConstantsHeroesData>(
    CONSTANTS_HEROES_QUERY,
    {},
    token,
  );
}
