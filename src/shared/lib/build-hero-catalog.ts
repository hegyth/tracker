import {
  fetchOpenDotaHeroes,
  openDotaPortraitUrl,
  type OpenDotaHero,
} from "@/shared/api/opendota/heroes";
import { fetchConstantsHeroes } from "@/shared/api/stratz/request";

export type HeroCatalogEntry = {
  readonly id: number;
  readonly name: string;
  readonly portraitUrl: string;
};

export async function buildHeroCatalogFromApis(
  stratzToken: string,
): Promise<readonly HeroCatalogEntry[]> {
  const [stratzResult, openDotaResult] = await Promise.allSettled([
    fetchConstantsHeroes(stratzToken),
    fetchOpenDotaHeroes(),
  ]);

  if (stratzResult.status === "rejected") {
    throw stratzResult.reason;
  }

  const stratzData = stratzResult.value;

  const openDotaHeroes: readonly OpenDotaHero[] =
    openDotaResult.status === "fulfilled" ? openDotaResult.value : [];

  const portraitById = new Map<number, string>();
  for (const h of openDotaHeroes) {
    portraitById.set(h.id, openDotaPortraitUrl(h));
  }

  const list = stratzData.constants?.heroes ?? [];

  return list.map((h) => {
    const id = h.id;
    const name = h.displayName ?? h.name ?? `Hero ${id}`;
    const portraitUrl =
      portraitById.get(id) ??
      openDotaPortraitUrl({ id, img: null, name: h.name, shortName: null });

    return { id, name, portraitUrl };
  });
}
