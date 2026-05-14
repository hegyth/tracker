/** Форматирует timestamp из STRATZ (секунды или мс) для отображения. */
export function formatStratzTimestamp(
  value: number | string | null | undefined,
): string {
  if (value === null || value === undefined) {
    return "—";
  }

  const n = typeof value === "string" ? Number(value) : value;

  if (!Number.isFinite(n) || n <= 0) {
    return "—";
  }

  const ms = n < 1e12 ? n * 1000 : n;

  try {
    return new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(ms));
  } catch {
    return "—";
  }
}
