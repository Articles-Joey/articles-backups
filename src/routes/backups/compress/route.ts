import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";

const execAsync = promisify(exec);

function getFolderSize(folderPath: string): number {
    let totalSize = 0;

    function walk(dir: string) {
        const files = fs.readdirSync(dir);
        for (const file of files) {
            const fullPath = path.join(dir, file);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                walk(fullPath);
            } else {
                totalSize += stat.size;
            }
        }
    }

    walk(folderPath);
    return totalSize;
}

export async function POST(req: any, res: any) {
    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({ error: "Not allowed in production" });
    }

    try {
        const { folderPath } = req.body || {};

        if (!folderPath || typeof folderPath !== "string") {
            return res.status(400).json({ error: "Invalid folder path" });
        }

        const baseDir = process.cwd();
        const resolvedPath = path.resolve(baseDir, folderPath);
        const dataDir = path.join(resolvedPath, "data");
        const zipPath = path.join(resolvedPath, "data.zip");
        const detailsPath = path.join(resolvedPath, "details.json");

        if (
            !resolvedPath.startsWith(baseDir + path.sep) &&
            resolvedPath !== baseDir
        ) {
            return res
                .status(400)
                .json({ error: "Path is outside the project directory" });
        }

        if (
            !fs.existsSync(resolvedPath) ||
            !fs.lstatSync(resolvedPath).isDirectory()
        ) {
            return res.status(404).json({ error: "Folder does not exist" });
        }

        let details: Record<string, any> = {};
        if (fs.existsSync(detailsPath)) {
            try {
                details = JSON.parse(fs.readFileSync(detailsPath, "utf-8"));
            } catch (err) {
                console.warn("Failed to parse details.json:", err);
            }
        }

        const isCompressed = !!details.compressed;

        if (isCompressed) {
            if (fs.existsSync(zipPath)) {
                if (fs.existsSync(dataDir)) {
                    fs.rmSync(dataDir, { recursive: true, force: true });
                }
                const extractCommand = `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${dataDir}' -Force"`;
                await execAsync(extractCommand);
                fs.unlinkSync(zipPath);
            }

            details.compressed = false;
            delete details.compressionSize;
            fs.writeFileSync(
                detailsPath,
                JSON.stringify(details, null, 2),
                "utf-8",
            );

            return res.json({ success: true, action: "uncompressed" });
        }

        if (!fs.existsSync(dataDir) || !fs.lstatSync(dataDir).isDirectory()) {
            return res
                .status(400)
                .json({ error: "Missing data/ folder to compress" });
        }

        const preSize = getFolderSize(dataDir);
        details.preCompressionSize = preSize;
        fs.writeFileSync(
            detailsPath,
            JSON.stringify(details, null, 2),
            "utf-8",
        );

        const command = `powershell -Command "Compress-Archive -Path '${dataDir}\\*' -DestinationPath '${zipPath}' -Force"`;
        await execAsync(command);

        fs.rmSync(dataDir, { recursive: true, force: true });

        const zipStats = fs.statSync(zipPath);
        details.compressed = true;
        details.compressionSize = zipStats.size;

        fs.writeFileSync(
            detailsPath,
            JSON.stringify(details, null, 2),
            "utf-8",
        );

        return res.json({
            success: true,
            action: "compressed",
            zipPath,
            compressionSize: zipStats.size,
            preCompressionSize: preSize,
        });
    } catch (err: any) {
        console.error("Compression error:", err);
        return res.status(500).json({ error: "Failed to toggle compression" });
    }
}
