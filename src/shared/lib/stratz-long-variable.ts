/**
 * Значение для GraphQL-скаляра Long в STRATZ: в JSON переменных нужен number,
 * иначе сервер получает строку и не может привести её к Long.
 */
export function toStratzLongVariable(value: number | string): number {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || !Number.isInteger(value)) {
      throw new Error("Long: ожидается целое число");
    }
    return value;
  }

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error("Long: ожидается строка из цифр");
  }

  const n = Number(trimmed);
  if (!Number.isSafeInteger(n)) {
    throw new Error(
      "Long: id слишком большой для точного представления в JS number",
    );
  }

  return n;
}
