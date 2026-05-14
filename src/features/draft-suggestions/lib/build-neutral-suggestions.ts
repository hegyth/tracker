import { mergeReservedHeroIds, type ParsedGsiDraft } from "@/entities/dota-draft";

/**
 * Заготовка движка подсказок: исключаем занятых героев и берём первых N
 * по алфавиту. Позже сюда можно подмешать винрейты STRATZ / контрпики.
 */
export function buildNeutralHeroSuggestions(input: {
  readonly heroesById: Record<number, string>;
  readonly draft: ParsedGsiDraft;
  readonly take: number;
}): ReadonlyArray<{ readonly id: number; readonly label: string }> {
  const reserved = mergeReservedHeroIds(input.draft);
  const candidates = Object.entries(input.heroesById)
    .map(([id, label]) => ({ id: Number(id), label }))
    .filter((h) => Number.isFinite(h.id) && !reserved.has(h.id))
    .sort((a, b) => a.label.localeCompare(b.label, "ru"));

  return candidates.slice(0, input.take);
}
