import path from "node:path";
import { fileURLToPath } from "node:url";

import { app, BrowserWindow, shell } from "electron";

import { startGsiServer, type GsiServerHandle } from "./gsi-server.js";
import { registerIpcHandlers } from "./ipc-register.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RENDERER_DIST = path.join(__dirname, "../dist/index.html");

let mainWindow: BrowserWindow | null = null;
let gsiHandle: GsiServerHandle | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      // ESM preload + `import "electron"` в sandbox не поддерживаются; без UI.
      sandbox: false,
    },
  });

  mainWindow.on("ready-to-show", () => {
    mainWindow?.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    void shell.openExternal(details.url);
    return { action: "deny" };
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(RENDERER_DIST);
  }
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

void app.whenReady().then(() => {
  registerIpcHandlers();
  gsiHandle = startGsiServer(() => mainWindow);
  createWindow();
});

app.on("before-quit", () => {
  gsiHandle?.stop();
  gsiHandle = null;
});
