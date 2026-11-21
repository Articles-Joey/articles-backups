import fs from "fs";
import path from "path";

export async function POST(req, res) {
    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({ error: "Not allowed in production" });
    }

    try {
        const { filePath } = req.body || {};

        if (
            !filePath ||
            typeof filePath !== "string" ||
            !filePath.endsWith(".json")
        ) {
            return res.status(400).json({ error: "Invalid file path" });
        }

        const baseDir = process.cwd();
        const resolvedPath = path.resolve(baseDir, filePath);

        if (
            !resolvedPath.startsWith(baseDir + path.sep) &&
            resolvedPath !== baseDir
        ) {
            return res
                .status(400)
                .json({ error: "Path is outside the project directory" });
        }

        if (!fs.existsSync(resolvedPath)) {
            return res.status(404).json({ error: "File does not exist" });
        }

        const content = fs.readFileSync(resolvedPath, "utf-8");
        const json = JSON.parse(content);

        json.favorite = !json.favorite;

        fs.writeFileSync(resolvedPath, JSON.stringify(json, null, 2), "utf-8");

        return res.json({ success: true, favorite: json.favorite });
    } catch (err) {
        console.error("Error toggling favorite:", err);
        return res.status(500).json({ error: "Failed to toggle favorite" });
    }
}
