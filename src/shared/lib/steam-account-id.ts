const STEAM64_BASE = 76561197960265728n;

/**
 * Преобразует SteamID64 или URL профиля в 32-bit Steam Account ID,
 * который ожидает STRATZ в аргументе `steamAccountId`.
 */
export function parseSteamAccountId(input: string): number {
  const trimmed = input.trim();
  const profileMatch = trimmed.match(
    /steamcommunity\.com\/profiles\/(\d{17})/i,
  );
  const digits = profileMatch?.[1] ?? trimmed.replace(/\D/g, "");

  if (digits.length === 17 && /^\d{17}$/.test(digits)) {
    const steam64 = BigInt(digits);
    const account = steam64 - STEAM64_BASE;
    if (account <= 0n || account >= 2n ** 32n) {
      throw new Error("Некорректный SteamID64");
    }
    return Number(account);
  }

  if (/^\d{1,10}$/.test(trimmed)) {
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n <= 0) {
      throw new Error("Некорректный числовой идентификатор");
    }
    return Math.floor(n);
  }

  throw new Error(
    "Введите SteamID64 (17 цифр), ссылку на профиль или account id",
  );
}
