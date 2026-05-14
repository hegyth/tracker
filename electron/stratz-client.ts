import { STRATZ_GRAPHQL_URL } from "./constants.js";

export type StratzGraphqlPayload = {
  readonly query: string;
  readonly variables?: Readonly<Record<string, unknown>>;
  readonly token: string;
};

export type StratzGraphqlResult =
  | { readonly ok: true; readonly data: unknown }
  | { readonly ok: false; readonly message: string };

export async function executeStratzGraphql(
  payload: StratzGraphqlPayload,
): Promise<StratzGraphqlResult> {
  const trimmed = payload.token.trim();
  if (!trimmed) {
    return { ok: false, message: "Пустой STRATZ API token" };
  }

  try {
    const response = await fetch(STRATZ_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${trimmed}`,
      },
      body: JSON.stringify({
        query: payload.query,
        variables: payload.variables ?? {},
      }),
    });

    const body = (await response.json()) as {
      readonly data?: unknown;
      readonly errors?: ReadonlyArray<{ readonly message: string }>;
    };

    if (!response.ok) {
      return {
        ok: false,
        message: `HTTP ${response.status}: ${JSON.stringify(body)}`,
      };
    }

    if (body.errors?.length) {
      return {
        ok: false,
        message: body.errors.map((e) => e.message).join("; "),
      };
    }

    return { ok: true, data: body.data };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { ok: false, message };
  }
}
