import { STRATZ_GRAPHQL_URL } from "./constants.js";

export type StratzGraphqlPayload = {
  readonly query: string;
  readonly variables?: Readonly<Record<string, unknown>>;
  readonly token: string;
};

export type StratzGraphqlResult =
  | { readonly ok: true; readonly data: unknown }
  | { readonly ok: false; readonly message: string };

function normalizeBearerToken(raw: string): string {
  const t = raw.trim();
  const lower = t.toLowerCase();
  if (lower.startsWith("bearer ")) {
    return t.slice(7).trim();
  }
  return t;
}

function parseStratzResponse(
  text: string,
  status: number,
  contentType: string | null,
  ok: boolean,
): StratzGraphqlResult {
  const trimmed = text.trim();
  if (trimmed.startsWith("<")) {
    return {
      ok: false,
      message:
        "STRATZ вернул HTML вместо JSON (часто неверный токен, блокировка сети или прокси). " +
        `HTTP ${status}, Content-Type: ${contentType ?? "—"}. ` +
        "Проверьте токен на stratz.com (My Tokens), вставьте только JWT без слова Bearer " +
        "(приложение само добавит Bearer). Убедитесь, что запросы к api.stratz.com не режет файрвол/VPN.",
    };
  }

  let body: {
    readonly data?: unknown;
    readonly errors?: ReadonlyArray<{ readonly message: string }>;
  };
  try {
    body = JSON.parse(text) as {
      readonly data?: unknown;
      readonly errors?: ReadonlyArray<{ readonly message: string }>;
    };
  } catch {
    return {
      ok: false,
      message: `Не удалось разобрать ответ STRATZ (HTTP ${status}). Начало ответа: ${trimmed.slice(0, 200)}`,
    };
  }

  if (body.errors?.length) {
    return {
      ok: false,
      message: body.errors.map((e) => e.message).join("; "),
    };
  }

  if (!ok) {
    return {
      ok: false,
      message: `HTTP ${status}: ${trimmed.slice(0, 500)}`,
    };
  }

  return { ok: true, data: body.data };
}

export async function executeStratzGraphql(
  payload: StratzGraphqlPayload,
): Promise<StratzGraphqlResult> {
  const trimmed = normalizeBearerToken(payload.token);
  if (!trimmed) {
    return { ok: false, message: "Пустой STRATZ API token" };
  }

  try {
    const response = await fetch(STRATZ_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${trimmed}`,
        "User-Agent": "Tracker/0.1 (Electron; STRATZ GraphQL)",
      },
      body: JSON.stringify({
        query: payload.query,
        variables: payload.variables ?? {},
      }),
    });

    const text = await response.text();
    const contentType = response.headers.get("content-type");

    return parseStratzResponse(
      text,
      response.status,
      contentType,
      response.ok,
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { ok: false, message };
  }
}
