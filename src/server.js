import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import { GET as installLocation } from "./routes/install-location/route.js";
import { GET as documentsLocation } from "./routes/documents-location/route.js";
import { GET as openBackups } from "./routes/open-backups/route.js";
import { GET as openTemplates } from "./routes/open-backup-templates/route.js";
import { POST as openFolder } from "./routes/open-folder/route.js";
import templates from "./routes/templates/index.js";
import aws from "./routes/aws/index.js";
import backups from "./routes/backups/index.js";
import { createConfigurationRouter } from "./routes/configuration/index.js";
import { POST as encrypt } from "./routes/file-encrypt/route.js";
import { POST as decrypt } from "./routes/file-decrypt/route.js";

export async function startServer({
    dataDir,
    documentsDir,
    configurationDir = dataDir,
    configurationSampleDir = configurationDir,
    configurationToken,
    rendererDir,
    rendererDevUrl,
    port = 3000,
}) {
    const api = express();
    api.locals.dataDir = dataDir;
    api.locals.documentsDir = documentsDir;
    await fs.mkdir(path.join(dataDir, "backups"), { recursive: true });
    await fs.mkdir(path.join(dataDir, "backup-templates"), { recursive: true });
    api.use(cors());
    api.use(express.json());
    api.get("/api/test", (req, res) =>
        res.json({
            success: true,
            message: "Articles Backups API",
            timestamp: new Date().toISOString(),
        }),
    );
    api.get("/api/install-location", installLocation);
    api.get("/api/documents-location", documentsLocation);
    api.use(
        "/api/configuration",
        await createConfigurationRouter({
            directory: configurationDir,
            sampleDirectory: configurationSampleDir,
            token: configurationToken,
        }),
    );
    api.use("/api/templates", templates);
    api.use("/api/aws", aws);
    api.use("/api/backups", backups);
    api.post("/api/file-encrypt", encrypt);
    api.post("/api/file-decrypt", decrypt);
    api.get("/api/open-backups", openBackups);
    api.get("/api/open-backup-templates", openTemplates);
    api.post("/api/open-folder", openFolder);
    api.use("/api", (req, res) =>
        res.status(404).json({ error: "Unknown API endpoint" }),
    );
    if (rendererDevUrl) {
        api.get("/", (req, res) => {
            const frontend = new URL(rendererDevUrl);
            frontend.searchParams.set(
                "api",
                "http://127.0.0.1:" + req.socket.localPort,
            );
            res.set("Cache-Control", "no-store");
            res.redirect(frontend.href);
        });
    } else if (rendererDir) {
        // Only publish built renderer assets, never the data/configuration directory.
        api.use(express.static(rendererDir));
    }
    api.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        const status = error.status || (error.code === "ENOENT" ? 404 : 500);
        res.status(status).json({ error: error.message || "Request failed" });
    });
    const listen = (listenPort) =>
        new Promise((resolve, reject) => {
            const server = api.listen(listenPort, "127.0.0.1", () =>
                resolve(server),
            );
            server.once("error", reject);
        });
    try {
        return await listen(port);
    } catch (error) {
        if (error.code !== "EADDRINUSE" || port === 0) throw error;
        return listen(0);
    }
}
