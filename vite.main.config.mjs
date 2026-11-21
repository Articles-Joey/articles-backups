import { defineConfig } from "vite";

export default defineConfig({
    build: {
        rollupOptions: {
            external: [
                "electron",
                "express",
                "cors",
                "archiver",
                "@electron-internal/extract-zip",
                "electron-squirrel-startup",
                "update-electron-app",
            ],
            // Runtime file-URL imports must stay native imports in the CommonJS main process.
            output: { dynamicImportInCjs: true },
        },
    },
});
