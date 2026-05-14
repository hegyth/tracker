/** Базовый URL CDN OpenDota для поля `img` из `/api/heroes`. */
export const OPENDOTA_CDN_BASE = "https://cdn.opendota.com";

/** Зеркало Valve: тот же путь, что у OpenDota CDN, другой хост. */
export const STEAM_DOTA_CDN_BASE = "https://cdn.cloudflare.steamstatic.com";

export type OpenDotaHero = {
  readonly id: number;
  readonly name: string;
  readonly localized_name: string;
  readonly img: string | null;
};

export async function fetchOpenDotaHeroes(): Promise<readonly OpenDotaHero[]> {
  const response = await fetch("https://api.opendota.com/api/heroes");
  if (!response.ok) {
    throw new Error(`OpenDota heroes: HTTP ${response.status}`);
  }
  const data = (await response.json()) as OpenDotaHero[];
  return Array.isArray(data) ? data : [];
}

const NPC_DOTA_HERO_PREFIX = "npc_dota_hero_";

/** Имя файла портрета в `dota_react/heroes` (без `.png`). */
function dotaReactHeroFileBase(hero: {
  readonly name?: string | null;
  readonly shortName?: string | null;
}): string | null {
  const short = hero.shortName?.trim();
  if (short) {
    return short.toLowerCase();
  }
  const internal = hero.name?.trim();
  if (internal && internal.startsWith(NPC_DOTA_HERO_PREFIX)) {
    return internal.slice(NPC_DOTA_HERO_PREFIX.length).toLowerCase();
  }
  return null;
}

export function openDotaPortraitUrl(
  hero: Pick<OpenDotaHero, "id" | "img"> & {
    readonly name?: string | null;
    readonly shortName?: string | null;
  },
): string {
  if (hero.img && hero.img.startsWith("/")) {
    return `${OPENDOTA_CDN_BASE}${hero.img}`;
  }
  const base = dotaReactHeroFileBase(hero);
  if (base) {
    return `${OPENDOTA_CDN_BASE}/apps/dota2/images/dota_react/heroes/${base}.png`;
  }
  return `${OPENDOTA_CDN_BASE}/apps/dota2/images/dota_react/heroes/${hero.id}.png`;
}

/** Подмена хоста OpenDota на Steam CDN (тот же путь). Возвращает null, если не OpenDota URL. */
export function mirrorHeroPortraitToSteamCdn(url: string): string | null {
  if (!url.startsWith(OPENDOTA_CDN_BASE)) {
    return null;
  }
  return `${STEAM_DOTA_CDN_BASE}${url.slice(OPENDOTA_CDN_BASE.length)}`;
}
