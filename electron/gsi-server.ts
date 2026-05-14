import type { BrowserWindow } from "electron";
import { createServer, type IncomingMessage, type Server } from "node:http";

import { GSI_HOST, GSI_PORT } from "./constants.js";
import { GSI_UPDATE_CHANNEL } from "./ipc-channels.js";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => {
      chunks.push(c);
    });
    req.on("end", () => {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

export type GsiServerHandle = {
  readonly port: number;
  readonly stop: () => void;
};

export function startGsiServer(getWindow: () => BrowserWindow | null): GsiServerHandle {
  const server: Server = createServer((req, res) => {
    if (req.method !== "POST") {
      res.writeHead(404);
      res.end();
      return;
    }

    void (async () => {
      try {
        const raw = await readBody(req);
        let parsed: unknown;
        try {
          parsed = JSON.parse(raw) as unknown;
        } catch {
          res.writeHead(400);
          res.end("invalid json");
          return;
        }

        const win = getWindow();
        if (win && !win.isDestroyed()) {
          win.webContents.send(GSI_UPDATE_CHANNEL, parsed);
        }

        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end("ok");
      } catch {
        res.writeHead(500);
        res.end();
      }
    })();
  });

  server.listen(GSI_PORT, GSI_HOST);

  return {
    port: GSI_PORT,
    stop: () => {
      server.close();
    },
  };
}
