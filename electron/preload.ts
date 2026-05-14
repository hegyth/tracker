import { contextBridge, ipcRenderer } from "electron";

import {
  GSI_STATUS_CHANNEL,
  GSI_UPDATE_CHANNEL,
  STRATZ_GRAPHQL_CHANNEL,
} from "./ipc-channels.js";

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

contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,

  stratzGraphql: (payload: StratzGraphqlPayload) =>
    ipcRenderer.invoke(
      STRATZ_GRAPHQL_CHANNEL,
      payload,
    ) as Promise<StratzGraphqlResult>,

  getGsiStatus: () =>
    ipcRenderer.invoke(GSI_STATUS_CHANNEL) as Promise<GsiStatus>,

  onGsiUpdate: (handler: (payload: unknown) => void) => {
    const listener = (_event: unknown, data: unknown) => {
      handler(data);
    };
    ipcRenderer.on(GSI_UPDATE_CHANNEL, listener);
    return () => {
      ipcRenderer.removeListener(GSI_UPDATE_CHANNEL, listener);
    };
  },
} as const);
