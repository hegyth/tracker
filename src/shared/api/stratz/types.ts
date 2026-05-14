/** Ответ `player` для сводки профиля (минимальный набор полей). */
export type StratzPlayerSummaryData = {
  readonly player: {
    readonly matchCount: number;
    readonly winCount: number;
    readonly steamAccount: {
      readonly id: number;
      readonly name: string | null;
    } | null;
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
