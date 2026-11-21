import fs from "node:fs/promises";
import path from "node:path";
import { shell } from "electron";
export async function openFolder(folder, res) {
    if (typeof folder !== "string" || !path.isAbsolute(folder))
        return res
            .status(400)
            .json({ error: "An absolute folderPath is required" });
    const stat = await fs.stat(folder);
    const target = stat.isDirectory() ? folder : path.dirname(folder);
    const error = await shell.openPath(target);
    if (error) return res.status(500).json({ error });
    res.json({ success: true, opened: target });
}
