import { MATCHES_PAGE_DEFAULT_TAKE } from "../config";

/** Запрос списка матчей игрока без пользовательских фильтров (только take/skip). */
export function buildDefaultPlayerMatchesRequest(
  skip: number,
): Record<string, unknown> {
  return { take: MATCHES_PAGE_DEFAULT_TAKE, skip };
}
