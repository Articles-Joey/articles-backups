import { app, BrowserWindow, ipcMain, Tray, Menu, shell } from "electron";
import * as path from "path";
import fs from "node:fs/promises";
import started from "electron-squirrel-startup";
import { startServer } from "./server.js";
import { createNativeIconController, windowsAppId } from "./nativeIcons.js";
import { randomBytes } from "node:crypto";
import { updateElectronApp } from "update-electron-app";

// import imgUrl from '../public/assets/articles-media-logo.jpg';
// import appIconPath from '../public/logo.ico';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
    app.quit();
}

if (process.platform === "win32") app.setAppUserModelId(windowsAppId());

updateElectronApp();

const webOnly = process.argv.includes("--web");

const configurationToken = randomBytes(32).toString("hex");
ipcMain.handle("get-configuration-token", () => configurationToken);
let apiServer;
let apiBaseUrl;
ipcMain.handle("get-api-url", () => apiBaseUrl);
app.on("before-quit", () => {
    app.isQuiting = true;
    apiServer?.close();
});

// Auto-start IPC handlers
ipcMain.handle("get-autostart-settings", () => {
    const settings = app.getLoginItemSettings();
    return settings.openAtLogin;
});

ipcMain.handle("set-autostart-settings", (event, openAtLogin) => {
    app.setLoginItemSettings({
        openAtLogin: openAtLogin,
        path: app.getPath("exe"), // Optional: helps ensure correct path on Windows
    });
    return app.getLoginItemSettings().openAtLogin;
});

let tray = null;
let mainWindow = null;
let nativeIcons = null;

function quitApplication() {
    app.isQuiting = true;
    app.quit();
}

let restartRequested = false;

async function restartApplication() {
    if (restartRequested) return;
    restartRequested = true;
    try {
        if (!app.isPackaged && MAIN_WINDOW_VITE_DEV_SERVER_URL) {
            // Ask the active Forge launcher to replace Electron and retain Vite.
            const control = JSON.parse(
                await fs.readFile(
                    path.join(
                        app.getAppPath(),
                        ".vite",
                        "development-restart.json",
                    ),
                    "utf8",
                ),
            );
            if (
                control.pid !== process.pid ||
                !Number.isInteger(control.port) ||
                control.port < 1 ||
                control.port > 65535 ||
                typeof control.token !== "string" ||
                !/^[a-f0-9]{64}$/.test(control.token)
            ) {
                throw new Error(
                    "Restart the development launcher once to enable application restarts.",
                );
            }
            const response = await fetch(
                "http://127.0.0.1:" + control.port + "/restart",
                {
                    method: "POST",
                    headers: { "X-Restart-Token": control.token },
                    signal: AbortSignal.timeout(5000),
                },
            );
            if (!response.ok) {
                throw new Error(
                    "The development launcher could not restart the application.",
                );
            }
            return;
        }
        // Electron preserves the current launch arguments, including --web.
        app.relaunch();
        quitApplication();
    } catch (error) {
        restartRequested = false;
        throw error;
    }
}

ipcMain.handle("restart-application", (event) => {
    if (
        !mainWindow ||
        mainWindow.isDestroyed() ||
        event.sender !== mainWindow.webContents ||
        event.senderFrame !== mainWindow.webContents.mainFrame
    ) {
        throw new Error("Application restart requires the app window");
    }
    return restartApplication();
});

ipcMain.handle("quit-application", (event) => {
    if (
        !mainWindow ||
        mainWindow.isDestroyed() ||
        event.sender !== mainWindow.webContents ||
        event.senderFrame !== mainWindow.webContents.mainFrame
    ) {
        throw new Error("Application exit requires the app window");
    }
    quitApplication();
});

ipcMain.handle("open-in-browser", (event) => {
    if (
        !mainWindow ||
        mainWindow.isDestroyed() ||
        event.sender !== mainWindow.webContents ||
        event.senderFrame !== mainWindow.webContents.mainFrame
    ) {
        throw new Error("Opening the browser requires the app window");
    }
    return shell.openExternal(apiBaseUrl);
});

function openBrowser() {
    shell.openExternal(apiBaseUrl).catch((error) => {
        console.error("Could not open Articles Backups in the browser:", error);
    });
}

function requireIconWindow(event) {
    if (
        !mainWindow ||
        mainWindow.isDestroyed() ||
        event.sender !== mainWindow.webContents ||
        !nativeIcons
    )
        throw new Error("Native icon access requires the app window");
}
ipcMain.handle("get-theme-icon-source", (event, theme) => {
    requireIconWindow(event);
    return nativeIcons.source(theme);
});
ipcMain.handle("set-theme-icon", (event, payload) => {
    requireIconWindow(event);
    return nativeIcons.update(payload);
});

const createWindow = () => {
    // Create the browser window.
    mainWindow = new BrowserWindow({
        autoHideMenuBar: true,
        width: 800,
        height: 600,
        icon: nativeIcons.image,
        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
        },
        // titleBarStyle: 'hidden',
        ...(process.platform !== "darwin" ? { titleBarOverlay: true } : {}),
        titleBarOverlay: {
            color: "#2f3241",
            symbolColor: "#74b1be",
            height: 50,
        },
    });

    nativeIcons.attachWindow(mainWindow);

    // and load the index.html of the app.
    if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
        // mainWindow.loadURL('https://github.com')
        mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
        // Open the DevTools.
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(
            path.join(
                __dirname,
                `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`,
            ),
        );
    }

    // Minimize to tray logic
    mainWindow.on("minimize", (event) => {
        event.preventDefault();
        mainWindow.hide();
    });

    mainWindow.on("close", (event) => {
        if (!app.isQuiting) {
            event.preventDefault();
            mainWindow.hide();
        }
        return false;
    });
};

function createTray() {
    tray = new Tray(nativeIcons.trayImage);
    nativeIcons.attachTray(tray);
    const contextMenu = Menu.buildFromTemplate([
        ...(webOnly
            ? []
            : [
                  {
                      label: "Show App",
                      click: () => mainWindow.show(),
                  },
              ]),
        {
            label: "Open in Browser",
            click: openBrowser,
        },
        {
            label: "GitHub",
            click: function () {
                shell.openExternal(
                    "https://github.com/Articles-Joey/articles-backups",
                ); // Replace with your repo URL
            },
        },
        {
            label: "Restart",
            click: () => {
                restartApplication().catch((error) => {
                    console.error("Could not restart Articles Backups:", error);
                });
            },
        },
        {
            label: "Quit",
            click: quitApplication,
        },
    ]);
    tray.setToolTip("Articles Backups");
    tray.setContextMenu(contextMenu);
    tray.on("double-click", () => {
        if (webOnly) openBrowser();
        else mainWindow.show();
    });
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
    nativeIcons = await createNativeIconController();
    apiServer = await startServer({
        dataDir: app.isPackaged ? app.getPath("userData") : app.getAppPath(),
        documentsDir: app.getPath("documents"),
        configurationDir: app.isPackaged
            ? app.getPath("userData")
            : app.getAppPath(),
        configurationSampleDir: app.getAppPath(),
        configurationToken,
        rendererDevUrl: MAIN_WINDOW_VITE_DEV_SERVER_URL || undefined,
        rendererDir: path.join(
            __dirname,
            `../renderer/${MAIN_WINDOW_VITE_NAME}`,
        ),
    });
    apiBaseUrl = "http://127.0.0.1:" + apiServer.address().port;
    console.info("Articles Backups website:", apiBaseUrl);

    // session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    //   callback({
    //     responseHeaders: Object.assign({
    //       "Content-Security-Policy": ["default-src 'self'"]
    //     }, details.responseHeaders)
    //   });
    // });

    createTray(); // Always create tray on startup
    if (webOnly) openBrowser();
    else createWindow();

    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    app.on("activate", () => {
        if (webOnly) openBrowser();
        else if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
    if (process.platform !== "darwin" && !webOnly) {
        app.quit();
    }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
