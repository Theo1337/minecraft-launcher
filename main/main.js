// main.js
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const isDev = require("electron-is-dev");

// On Windows, set an AppUserModelID so the taskbar shows the correct icon
if (process.platform === "win32") {
  try {
    app.setAppUserModelId("com.minecraft.launcher");
  } catch (e) {
    // ignore
  }
}

// Main delegates MSMC logic to a small helper module
const { loginMicrosoft } = require(path.join(__dirname, "msmc-login"));
const { clearAuth, loadAuth, isExpired } = require(path.join(
  __dirname,
  "auth-store"
));

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    resizable: false,
    minimizable: true,
    maximizable: false,
    fullscreenable: false,
    frame: false,
    // icon moved to project images folder
    icon: path.join(__dirname, "..", "images", "logo.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: true, // Be cautious with nodeIntegration in production
      contextIsolation: false, // For simplicity in dev, but consider true with preload
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.setAutoHideMenuBar(true);

  // Load the React app in development, or the built HTML file in production
  mainWindow.loadURL(
    isDev
      ? "http://localhost:3000" // React development server
      : `file://${path.join(__dirname, "../build/index.html")}` // React production build
  );

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// IPC handlers for window actions from renderer
ipcMain.on("window:minimize", () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on("window:close", () => {
  if (mainWindow) mainWindow.close();
});

// Auth handler: perform Microsoft auth in main process using msmc's Auth
ipcMain.handle("auth:login", async (event, { provider } = {}) => {
  if (provider !== "microsoft") {
    return { success: false, error: 'Only provider "microsoft" is supported' };
  }

  // try stored first, then interactive if needed
  const res = await loginMicrosoft({ adapter: "raw", useStored: true });

  if (!res || !res.success) {
    return {
      success: false,
      error: res && res.error ? res.error : "Unknown error",
    };
  }

  // notify renderer(s)
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("auth:success", {
        provider: "microsoft",
        payload: res.authorization,
      });
    }
  } catch (e) {
    // non-fatal
  }

  return { success: true, result: res.authorization };
});

ipcMain.handle("auth:logout", async () => {
  try {
    await clearAuth();
    return { success: true };
  } catch (e) {
    return { success: false, error: e && e.message ? e.message : String(e) };
  }
});

// Return stored auth and whether it's expired/valid
ipcMain.handle("auth:get", async () => {
  try {
    const item = await loadAuth();
    if (!item) return { success: false, error: "no-stored-auth" };
    const valid = !isExpired(item);
    return { success: true, auth: item, valid };
  } catch (e) {
    return { success: false, error: e && e.message ? e.message : String(e) };
  }
});

// Launch Minecraft using minecraft-launcher-core and the stored auth
ipcMain.handle(
  "game:launch",
  async (event, { profilePath, directory, memory } = {}) => {
    try {
      const { Client } = require("minecraft-launcher-core");
      const path = require("node:path");

      const stored = await loadAuth();
      if (!stored) {
        return { success: false, error: "no-stored-auth" };
      }

      // resolve authorization from stored item: prefer stored.authorization,
      // otherwise try token.mclc() if available, otherwise assume stored is the auth
      let authorization = null;
      if (stored.authorization) authorization = stored.authorization;
      else if (stored.token && typeof stored.token.mclc === "function") {
        try {
          authorization = stored.token.mclc();
        } catch (err) {
          authorization = stored.token;
        }
      } else authorization = stored;

      if (!authorization || !authorization.access_token) {
        console.error(
          "[game:launch] missing access token on authorization:",
          authorization
        );
        return { success: false, error: "missing-access-token" };
      }

      const launcher = new Client();

      const opts = {
        authorization,
        // place game files in userData/minecraft for stability
        root: profilePath ? profilePath : "./.minecraft",
        directory: directory ? directory : "./.minecraft/versions/1.21.10",
        javaPath: path.join(__dirname, "../java/bin/java.exe"),
        memory: memory || { max: "2G", min: "1G" },
        version: {
          number: "1.21.10",
          type: "release",
        },
      };

      launcher.launch(opts);

      // forward useful events to main console and optional renderer
      launcher.on("debug", (e) => {
        console.debug("[mclc debug]", e);
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send("game:event", {
            type: "debug",
            payload: e,
          });
      });
      launcher.on("data", (e) => {
        console.log("[mclc data]", e);
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send("game:event", {
            type: "data",
            payload: e,
          });
      });
      launcher.on("progress", (e) => {
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send("game:event", {
            type: "progress",
            payload: e,
          });

        console.log("[mclc progress]", e);
      });
      launcher.on("error", (e) => {
        console.error("[mclc error]", e);
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send("game:event", {
            type: "error",
            payload: String(e),
          });
      });

      launcher.on("close", (e) => {
        console.log("[mclc close]", e);
        if (mainWindow && !mainWindow.isDestroyed())
          mainWindow.webContents.send("game:event", {
            type: "close",
            payload: e,
          });
      });

      return { success: true };
    } catch (e) {
      console.error("[game:launch] error:", e);
      return { success: false, error: e && e.message ? e.message : String(e) };
    }
  }
);

// diagnostic ping for renderer to verify handler availability
ipcMain.handle("game:ping", async () => {
  return { success: true };
});

console.log(
  "[main] Registered IPC handlers: auth:get, auth:login, auth:logout, game:launch, game:ping"
);
