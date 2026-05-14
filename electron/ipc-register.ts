import { ipcMain } from "electron";

import { GSI_HOST, GSI_PORT } from "./constants.js";
import {
  GSI_STATUS_CHANNEL,
  STRATZ_GRAPHQL_CHANNEL,
} from "./ipc-channels.js";
import {
  executeStratzGraphql,
  type StratzGraphqlPayload,
} from "./stratz-client.js";

export function registerIpcHandlers(): void {
  ipcMain.handle(
    STRATZ_GRAPHQL_CHANNEL,
    async (_evt, payload: StratzGraphqlPayload) => {
      return executeStratzGraphql(payload);
    },
  );

  ipcMain.handle(GSI_STATUS_CHANNEL, () => ({
    host: GSI_HOST,
    port: GSI_PORT,
  }));
}
