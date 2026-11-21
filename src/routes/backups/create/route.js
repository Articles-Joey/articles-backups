import fs from "fs";
import path from "path";

export async function POST(req, res) {
    try {
        const body = req.body || {};
        const { name, backupTemplate, downloadLocation } = body;

        if (!name || !backupTemplate?.name || !downloadLocation) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        const now = new Date();
        const folderName = now
            .toISOString()
            .replace(/T/, "_")
            .replace(/:/g, "-")
            .replace(/\..+/, "");

        const backupsDir = path.join(downloadLocation, backupTemplate.name);
        const newFolderPath = path.join(backupsDir, folderName);

        if (!fs.existsSync(backupsDir)) {
            fs.mkdirSync(backupsDir, { recursive: true });
        }

        fs.mkdirSync(newFolderPath, { recursive: true });

        const sourceFolder = backupTemplate.locations?.[0];
        if (!sourceFolder) {
            return res
                .status(400)
                .json({ error: "Backup template has no locations" });
        }

        const targetDataFolder = path.join(newFolderPath, "data");
        copyFolderRecursiveSync(sourceFolder, targetDataFolder);

        const preCompressionSize = getFolderSizeSync(sourceFolder);

        const details = {
            version: "1.0.0",
            createdAt: now.toISOString(),
            size: preCompressionSize,
            preCompressionSize: preCompressionSize,
            name: backupTemplate.name,
            date: new Date(),
        };

        const detailsPath = path.join(newFolderPath, "details.json");
        fs.writeFileSync(detailsPath, JSON.stringify(details, null, 2));

        return res.json({
            message: "Backup folder created",
            folder: newFolderPath,
        });
    } catch (error) {
        console.error("Error creating backup folder:", error);
        return res
            .status(500)
            .json({ error: "Failed to create backup folder" });
    }
}

function getFolderSizeSync(folderPath) {
    let totalSize = 0;

    const entries = fs.readdirSync(folderPath, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(folderPath, entry.name);

        if (entry.isDirectory()) {
            totalSize += getFolderSizeSync(fullPath);
        } else {
            const stats = fs.statSync(fullPath);
            totalSize += stats.size;
        }
    }

    return totalSize;
}

function copyFolderRecursiveSync(source, target) {
    if (!fs.existsSync(source)) return;

    if (!fs.existsSync(target)) {
        fs.mkdirSync(target, { recursive: true });
    }

    const entries = fs.readdirSync(source, { withFileTypes: true });

    for (const entry of entries) {
        const srcPath = path.join(source, entry.name);
        const destPath = path.join(target, entry.name);

        if (entry.isDirectory()) {
            copyFolderRecursiveSync(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}
