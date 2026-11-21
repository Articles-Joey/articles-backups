import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";

const execFileAsync = promisify(execFile);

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
        const { folderPath, veracryptLocation } = req.body || {};

        if (!folderPath || typeof folderPath !== "string") {
            return res.status(400).json({ error: "Invalid folder path" });
        }

        if (
            typeof veracryptLocation !== "string" ||
            !veracryptLocation.trim() ||
            !path.isAbsolute(veracryptLocation)
        ) {
            return res.status(400).json({
                error: "veracryptLocation is required and must be an absolute volume file path",
            });
        }

        const veracryptFormat = process.env.VERACRYPT_EXE_LOCATION?.trim();
        if (!veracryptFormat) {
            return res
                .status(500)
                .json({ error: "VERACRYPT_EXE_LOCATION is not configured" });
        }
        if (
            !path.isAbsolute(veracryptFormat) ||
            !fs.existsSync(veracryptFormat) ||
            !fs.statSync(veracryptFormat).isFile()
        ) {
            return res.status(500).json({
                error: "VERACRYPT_EXE_LOCATION must point to an existing executable file",
            });
        }

        const baseDir = process.cwd();
        const resolvedPath = path.resolve(baseDir, folderPath);
        const detailsPath = path.join(resolvedPath, "details.json");
        const encryptedVolumePath = path.resolve(veracryptLocation);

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

        const isEncrypted = !!details.encrypted;

        if (isEncrypted) {
            return res.json({ success: true, action: "Already encrypted" });
        }

        if (fs.existsSync(encryptedVolumePath)) {
            return res
                .status(409)
                .json({ error: "The VeraCrypt volume path already exists" });
        }

        await execFileAsync(
            veracryptFormat,
            [
                "/create",
                encryptedVolumePath,
                "/size",
                "200M",
                "/password",
                "test",
                "/encryption",
                "AES",
                "/hash",
                "sha-512",
                "/filesystem",
                "exFAT",
                "/pim",
                "0",
                "/silent",
            ],
            { windowsHide: true },
        );

        details.encrypted = true;
        fs.writeFileSync(
            detailsPath,
            JSON.stringify(details, null, 2),
            "utf-8",
        );

        return res.json({
            success: true,
            action: "Encrypted with VeraCrypt",
            volume: encryptedVolumePath,
        });
    } catch (err: any) {
        console.error("Encryption error:", err);
        return res.status(500).json({ error: "Failed to encrypt folder" });
    }
}
