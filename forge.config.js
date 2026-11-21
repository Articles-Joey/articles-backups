// const { app } = require('electron');

const { FusesPlugin } = require("@electron-forge/plugin-fuses");
const { FuseV1Options, FuseVersion } = require("@electron/fuses");

const path = require("node:path");
const fs = require("node:fs/promises");
const { createServer } = require("node:http");
const { randomBytes } = require("node:crypto");

// const rootPath = app.getAppPath();
// const rootPath = __dirname;

// console.log('rootPath', rootPath);

const setIcon = path.resolve(__dirname, "src/logo.ico");

// console.log('setIcon', setIcon);

let developmentRestartControl;

async function registerDevelopmentRestart(_config, child) {
    if (!developmentRestartControl) {
        const { requestAppRestart } =
            await import("@electron-forge/core-utils/restart");
        const token = randomBytes(32).toString("hex");
        const server = createServer((req, res) => {
            if (
                req.method !== "POST" ||
                req.url !== "/restart" ||
                req.headers["x-restart-token"] !== token
            ) {
                res.writeHead(403).end();
                return;
            }
            // Let the app receive its response before Forge replaces the process.
            res.once("finish", () => {
                setImmediate(() => {
                    if (!requestAppRestart()) {
                        console.error(
                            "Forge could not restart the Electron process.",
                        );
                    }
                });
            });
            res.writeHead(202, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ restarting: true }));
        });
        await new Promise((resolve, reject) => {
            server.once("error", reject);
            server.listen(0, "127.0.0.1", resolve);
        });
        server.unref();
        developmentRestartControl = { server, token };
    }
    const directory = path.join(__dirname, ".vite");
    const filename = path.join(directory, "development-restart.json");
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(
        filename + ".tmp",
        JSON.stringify({
            port: developmentRestartControl.server.address().port,
            token: developmentRestartControl.token,
            pid: child.pid,
        }),
        { mode: 0o600 },
    );
    await fs.rename(filename + ".tmp", filename);
}

module.exports = {
    hooks: { postStart: registerDevelopmentRestart },
    packagerConfig: {
        asar: {
            unpack: "**/node_modules/@electron-internal/extract-zip/**/*.node",
        },
        executableName: "articles-backups",
        extraResource: [
            path.resolve(__dirname, "src/logo.ico"),
            path.resolve(__dirname, "src/logo-small.png"),
            path.resolve(__dirname, "public/img/windows-11-logo.webp"),
            path.resolve(__dirname, "public/img/apple-logo.png"),
        ],
        win32metadata: {
            CompanyName: "Articles Media",
            FileDescription: "Articles Backups",
            ProductName: "Articles Backups",
        },
        // icon: './public/logo.ico',
        icon: setIcon,
    },
    rebuildConfig: {},
    makers: [
        {
            name: "@electron-forge/maker-squirrel",
            config: {
                name: "articles_backups",
                exe: "articles-backups.exe",
                setupIcon: setIcon,
            },
        },
        {
            name: "@electron-forge/maker-zip",
            platforms: ["darwin"],
        },
        {
            name: "@electron-forge/maker-deb",
            config: {
                options: {
                    icon: setIcon,
                },
            },
        },
        {
            name: "@electron-forge/maker-rpm",
            config: {},
        },
    ],
    plugins: [
        {
            name: "@electron-forge/plugin-vite",
            config: {
                // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
                // If you are familiar with Vite configuration, it will look really familiar.
                build: [
                    {
                        // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
                        entry: "src/main.js",
                        config: "vite.main.config.mjs",
                        target: "main",
                    },
                    {
                        entry: "src/preload.js",
                        config: "vite.preload.config.mjs",
                        target: "preload",
                    },
                ],
                renderer: [
                    {
                        name: "main_window",
                        config: "vite.renderer.config.mjs",
                    },
                ],
            },
        },
        // Fuses are used to enable/disable various Electron functionality
        // at package time, before code signing the application
        new FusesPlugin({
            version: FuseVersion.V1,
            [FuseV1Options.RunAsNode]: false,
            [FuseV1Options.EnableCookieEncryption]: true,
            [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
            [FuseV1Options.EnableNodeCliInspectArguments]: false,
            [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
            [FuseV1Options.OnlyLoadAppFromAsar]: true,
        }),
    ],
};
