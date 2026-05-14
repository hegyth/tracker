/// <reference types="vite/client" />

type StratzGraphqlPayload = {
  readonly query: string;
  readonly variables?: Readonly<Record<string, unknown>>;
  readonly token: string;
};

type StratzGraphqlResult =
  | { readonly ok: true; readonly data: unknown }
  | { readonly ok: false; readonly message: string };

type GsiStatus = {
  readonly host: string;
  readonly port: number;
};

type ElectronApi = {
  readonly platform: NodeJS.Platform;
  readonly stratzGraphql: (
    payload: StratzGraphqlPayload,
  ) => Promise<StratzGraphqlResult>;
  readonly getGsiStatus: () => Promise<GsiStatus>;
  readonly onGsiUpdate: (handler: (payload: unknown) => void) => () => void;
};

declare global {
  interface Window {
    readonly electronAPI: ElectronApi;
  }
}

export type { ElectronApi, GsiStatus, StratzGraphqlPayload, StratzGraphqlResult };
