import type { HeroCatalogEntry } from "@/shared/lib/build-hero-catalog";
import { mergeReservedHeroIds, type ParsedGsiDraft } from "@/entities/dota-draft";

/**
 * Заготовка движка подсказок: исключаем занятых героев и берём первых N
 * по алфавиту. Позже сюда можно подмешать винрейты STRATZ / контрпики.
 */
export function buildNeutralHeroSuggestions(input: {
  readonly heroesById: Record<number, HeroCatalogEntry>;
  readonly draft: ParsedGsiDraft;
  readonly take: number;
}): ReadonlyArray<{ readonly id: number; readonly label: string }> {
  const reserved = mergeReservedHeroIds(input.draft);
  const candidates = Object.values(input.heroesById)
    .filter((h) => !reserved.has(h.id))
    .map((h) => ({ id: h.id, label: h.name }))
    .sort((a, b) => a.label.localeCompare(b.label, "ru"));

  return candidates.slice(0, input.take);
}
