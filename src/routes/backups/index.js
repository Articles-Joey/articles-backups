import express from "express";
import fs from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import archiver from "archiver";
import { POST as encrypt } from "../file-encrypt/route.js";

const router = express.Router();
const invalid = (message) => Object.assign(new Error(message), { status: 400 });
const within = (parent, child) => {
    const rel = path.relative(parent, child);
    return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};
async function exists(file) {
    try {
        await fs.access(file);
        return true;
    } catch {
        return false;
    }
}
async function backupFolder(req) {
    const value = req.body?.folderPath;
    if (typeof value !== "string" || !value)
        throw invalid("Missing folderPath");
    const base = path.join(req.app.locals.dataDir, "backups");
    const folder = path.isAbsolute(value)
        ? path.resolve(value)
        : path.resolve(base, value);
    if (!path.isAbsolute(value) && !within(base, folder))
        throw invalid("Invalid backup path");
    if (
        path.dirname(folder) === folder ||
        !(await exists(path.join(folder, "details.json")))
    )
        throw invalid("Not a backup folder");
    return folder;
}
async function sizeOf(folder) {
    let size = 0;
    for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
        const file = path.join(folder, entry.name);
        if (entry.isSymbolicLink()) continue;
        size += entry.isDirectory()
            ? await sizeOf(file)
            : (await fs.stat(file)).size;
    }
    return size;
}
async function details(folder) {
    return JSON.parse(
        await fs.readFile(path.join(folder, "details.json"), "utf8"),
    );
}
async function saveDetails(folder, data) {
    await fs.writeFile(
        path.join(folder, "details.json"),
        JSON.stringify(data, null, 2),
    );
}
router.get("/list", async (req, res) => {
    let locations = [];
    try {
        locations = JSON.parse(req.query.storageLocations || "[]");
    } catch {
        throw invalid("Invalid storageLocations");
    }
    if (
        !Array.isArray(locations) ||
        locations.some((p) => typeof p !== "string" || !path.isAbsolute(p))
    )
        throw invalid("Storage locations must be absolute paths");
    const roots = [
        ...new Set(
            [req.app.locals.dataDir, ...locations].map((p) => path.resolve(p)),
        ),
    ];
    const backups = [];
    const seen = new Set();
    const scan = async (folder, depth) => {
        if (seen.has(folder)) return;
        seen.add(folder);
        let entries;
        try {
            entries = await fs.readdir(folder, { withFileTypes: true });
        } catch {
            return;
        }
        if (entries.some((e) => e.name === "details.json" && e.isFile())) {
            try {
                const data = await details(folder);
                if (data.name && data.date)
                    backups.push({
                        ...data,
                        directPath: folder,
                        directDetailsPath: path.join(folder, "details.json"),
                        templatePath:
                            data.templatePath ||
                            path.relative(
                                path.dirname(path.dirname(folder)),
                                folder,
                            ),
                    });
            } catch {
                /* Ignore malformed backup metadata. */
            }
            return;
        }
        if (depth > 0)
            for (const entry of entries)
                if (entry.isDirectory() && !entry.isSymbolicLink())
                    await scan(path.join(folder, entry.name), depth - 1);
    };
    for (const location of roots) await scan(path.join(location, "backups"), 2);
    backups.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ backups });
});
router.post("/create", async (req, res) => {
    const { backupTemplate: template, downloadLocation } = req.body || {};
    if (
        !template ||
        typeof template.name !== "string" ||
        !/^[^<>:"/\\|?*]+$/.test(template.name) ||
        template.name.startsWith(".")
    )
        throw invalid("Invalid backup template");
    if (!Array.isArray(template.locations) || !template.locations.length) {
        throw invalid(
            "This template has no source files or folders. Add a source path to the template before creating a backup.",
        );
    }
    const invalidSourceIndex = template.locations.findIndex(
        (source) => typeof source !== "string" || !path.isAbsolute(source),
    );
    if (invalidSourceIndex !== -1) {
        throw invalid(
            "Source location " +
                (invalidSourceIndex + 1) +
                " must be a full drive path, network share, or absolute folder path.",
        );
    }
    if (
        typeof downloadLocation !== "string" ||
        !path.isAbsolute(downloadLocation)
    )
        throw invalid("An absolute downloadLocation is required");
    const date = new Date().toISOString();
    const folderName =
        date.replace("T", "_").replace(/:/g, "-").replace(/\..+/, "") +
        "-" +
        date.slice(20, 23);
    const folder = path.join(
        downloadLocation,
        "backups",
        template.name,
        folderName,
    );
    for (const source of template.locations) {
        if (within(path.resolve(source), folder))
            throw invalid(
                "The backup destination cannot be inside a source folder",
            );
        await fs.access(source);
    }
    const dataDir = path.join(folder, "data");
    await fs.mkdir(dataDir, { recursive: true });
    try {
        const used = new Set();
        for (const source of template.locations) {
            const base = path.basename(source) || "root";
            let target = base;
            for (let i = 2; used.has(target.toLowerCase()); i++)
                target = base + "-" + i;
            used.add(target.toLowerCase());
            await fs.cp(source, path.join(dataDir, target), {
                recursive: true,
                errorOnExist: true,
                force: false,
            });
        }
        const data = {
            name: template.name,
            date,
            locations: template.locations,
            schedule_frequency: template.schedule_frequency || false,
            size: await sizeOf(dataDir),
            compressed: false,
            encrypted: false,
            favorite: false,
            templatePath: template.name + "/" + folderName,
        };
        await saveDetails(folder, data);
        res.json({ success: true, folder, backup: data });
    } catch (error) {
        // Keep incomplete copied data available for inspection; do not report success.
        throw error;
    }
});
router.post("/delete", async (req, res) => {
    const folder = await backupFolder(req);
    await fs.rm(folder, { recursive: true });
    res.json({ success: true });
});
router.post("/star", async (req, res) => {
    const file = req.body?.filePath;
    if (
        typeof file !== "string" ||
        !path.isAbsolute(file) ||
        path.basename(file) !== "details.json"
    )
        throw invalid("Invalid details path");
    const folder = path.dirname(file);
    const data = await details(folder);
    if (!data.name || !data.date) throw invalid("Invalid backup metadata");
    data.favorite = !data.favorite;
    await saveDetails(folder, data);
    res.json({ success: true, favorite: data.favorite });
});
router.post("/compress", async (req, res) => {
    const folder = await backupFolder(req);
    const data = await details(folder);
    if (data.encrypted)
        throw invalid("Decrypt the backup before compressing it");
    if (data.compressed)
        return res.json({ success: true, folder, alreadyCompressed: true });
    const source = path.join(folder, "data");
    const target = path.join(folder, "data.zip");
    const temporary = target + ".partial";
    try {
        await new Promise((resolve, reject) => {
            const output = createWriteStream(temporary);
            const archive = archiver("zip", { zlib: { level: 9 } });
            output.on("close", resolve);
            output.on("error", reject);
            archive.on("error", reject);
            archive.on("warning", reject);
            archive.pipe(output);
            archive.directory(source, false);
            archive.finalize().catch(reject);
        });
        await fs.rename(temporary, target);
        data.compressed = true;
        data.compressionSize = (await fs.stat(target)).size;
        await saveDetails(folder, data);
        await fs.rm(source, { recursive: true });
        res.json({
            success: true,
            folder,
            compressionSize: data.compressionSize,
        });
    } catch (error) {
        await fs.rm(temporary, { force: true }).catch(() => {});
        throw error;
    }
});
router.post("/decompress", async (req, res) => {
    const folder = await backupFolder(req);
    const data = await details(folder);
    if (data.encrypted)
        throw invalid("Decrypt the backup before decompressing it");
    if (!data.compressed)
        return res.json({ success: true, folder, alreadyDecompressed: true });
    const archive = path.join(folder, "data.zip");
    const target = path.join(folder, "data");
    if (!(await exists(archive)))
        throw invalid("The compressed backup archive data.zip is missing");
    if (await exists(target))
        throw invalid(
            "A data folder already exists. Move it out of this backup before decompressing to avoid overwriting files.",
        );
    const temporary = await fs.mkdtemp(path.join(folder, "data-extract-"));
    const temporaryDetails = temporary + ".json";
    let restored = false;
    let metadataSaved = false;
    try {
        // Resolve at runtime so Vite cannot bundle the native loader and erase import.meta.url.
        const requireFromMain = createRequire(__filename);
        const extractorUrl = pathToFileURL(
            requireFromMain.resolve("@electron-internal/extract-zip"),
        ).href;
        const { default: extract } = await import(
            /* @vite-ignore */ extractorUrl
        );
        await extract(archive, { dir: temporary });
        const size = await sizeOf(temporary);
        await fs.rename(temporary, target);
        restored = true;
        const updated = { ...data, compressed: false, size };
        delete updated.compressionSize;
        await fs.writeFile(temporaryDetails, JSON.stringify(updated, null, 2));
        await fs.rename(temporaryDetails, path.join(folder, "details.json"));
        metadataSaved = true;
        // A failed ZIP cleanup must not report a failed restore after it succeeded.
        let archiveRetained = false;
        try {
            await fs.rm(archive);
        } catch {
            archiveRetained = true;
        }
        res.json({
            success: true,
            folder,
            compressed: false,
            size,
            archiveRetained,
        });
    } catch (error) {
        // The original archive stays intact until extraction and metadata succeed.
        if (restored && !metadataSaved)
            await fs
                .rm(target, { recursive: true, force: true })
                .catch(() => {});
        throw error;
    } finally {
        await fs
            .rm(temporary, { recursive: true, force: true })
            .catch(() => {});
        await fs.rm(temporaryDetails, { force: true }).catch(() => {});
    }
});
router.post("/encrypt", async (req, res) => {
    req.body = { ...req.body, filePath: await backupFolder(req) };
    return encrypt(req, res);
});
export default router;
