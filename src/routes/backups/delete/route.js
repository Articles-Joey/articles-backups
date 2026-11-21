import fs from "fs";
import path from "path";

export async function POST(req, res) {
    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({ error: "Not allowed in production" });
    }

    try {
        const { folderPath } = req.body || {};

        if (!folderPath || typeof folderPath !== "string") {
            return res.status(400).json({ error: "Invalid folder path" });
        }

        const baseDir = path.join(process.cwd(), "backups");
        const resolvedPath = path.resolve(baseDir, folderPath);

        if (
            !resolvedPath.startsWith(baseDir + path.sep) &&
            resolvedPath !== baseDir
        ) {
            return res.status(400).json({ error: "Invalid path" });
        }

        if (
            !fs.existsSync(resolvedPath) ||
            !fs.lstatSync(resolvedPath).isDirectory()
        ) {
            return res.status(404).json({ error: "Folder does not exist" });
        }

        fs.rmSync(resolvedPath, { recursive: true, force: true });

        return res.json({ success: true, deleted: resolvedPath });
    } catch (err) {
        console.error("Delete folder error:", err);
        return res.status(500).json({ error: "Failed to delete folder" });
    }
}
