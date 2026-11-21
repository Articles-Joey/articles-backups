import { app, BrowserWindow, nativeImage } from "electron";
import fs from "node:fs/promises";
import { APP_THEMES } from "./themes/catalog.js";
import path from "node:path";

// Matches the Squirrel package and executable names in forge.config.js.
const packagedAppId = "com.squirrel.articles_backups.articles-backups";
export const windowsAppId = () =>
    app.isPackaged ? packagedAppId : packagedAppId + ".development";

function assetPath(name) {
    return app.isPackaged
        ? path.join(process.resourcesPath, name)
        : name === "logo.ico" || name === "logo-small.png"
          ? path.join(app.getAppPath(), "src", name)
          : path.join(app.getAppPath(), "public", "img", name);
}

function quoteWindowsArgument(value) {
    return (
        '"' +
        value.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1") +
        '"'
    );
}

export function createNativeIconController() {
    const brandedImage = nativeImage.createFromPath(
        assetPath("logo-small.png"),
    );
    if (brandedImage.isEmpty())
        throw new Error(
            "The Articles Media application icon could not be loaded",
        );
    let image = brandedImage;
    let tray = null;

    function configureTaskbar(window) {
        if (process.platform !== "win32" || window.isDestroyed()) return;
        // The taskbar relaunch/group icon is always the original, packaged Articles Media ICO.
        window.setAppDetails({
            appId: windowsAppId(),
            appIconPath: assetPath("logo.ico"),
            appIconIndex: 0,
            relaunchCommand: app.isPackaged
                ? quoteWindowsArgument(process.execPath)
                : quoteWindowsArgument(process.execPath) +
                  " " +
                  quoteWindowsArgument(app.getAppPath()),
            relaunchDisplayName: "Articles Backups",
        });
    }

    function applyWindow(window) {
        if (window.isDestroyed()) return;
        if (process.platform === "win32" || process.platform === "linux")
            window.setIcon(image);
        configureTaskbar(window);
    }

    return {
        get image() {
            return image;
        },
        get trayImage() {
            return image.resize({ width: 32, height: 32 });
        },
        attachWindow(window) {
            applyWindow(window);
            if (process.platform === "darwin") app.dock?.setIcon(image);
        },
        attachTray(value) {
            tray = value;
            if (!tray.isDestroyed())
                tray.setImage(image.resize({ width: 32, height: 32 }));
        },
        async source(theme) {
            if (!APP_THEMES.some((option) => option.value === theme))
                throw new Error("Unknown theme");
            const file =
                theme === "windows"
                    ? "windows-11-logo.webp"
                    : theme === "ios"
                      ? "apple-logo.png"
                      : "logo-small.png";
            const bytes = await fs.readFile(assetPath(file));
            return (
                "data:" +
                (file.endsWith(".webp") ? "image/webp" : "image/png") +
                ";base64," +
                bytes.toString("base64")
            );
        },
        update({ theme, dataUrl } = {}) {
            if (!APP_THEMES.some((option) => option.value === theme))
                throw new Error("Unknown theme");
            if (
                typeof dataUrl !== "string" ||
                dataUrl.length > 1024 * 1024 ||
                !dataUrl.startsWith("data:image/png;base64,")
            )
                throw new Error("Expected a PNG icon");
            const next = nativeImage.createFromDataURL(dataUrl);
            const size = next.getSize();
            if (next.isEmpty() || size.width > 512 || size.height > 512)
                throw new Error("Invalid icon image");
            image = next;
            for (const window of BrowserWindow.getAllWindows())
                applyWindow(window);
            if (tray && !tray.isDestroyed())
                tray.setImage(image.resize({ width: 32, height: 32 }));
            if (process.platform === "darwin") app.dock?.setIcon(image);
            return { success: true };
        },
    };
}
