import fs from "fs";
import path from "path";

// Helper to get all backup details from a given directory
function getBackupDetailsFromDir(backupsDir) {
    if (!fs.existsSync(backupsDir)) return [];
    const detailsList = [];
    const topFolders = fs.readdirSync(backupsDir);
    for (const subfolder of topFolders) {
        const subfolderPath = path.join(backupsDir, subfolder);
        if (!fs.lstatSync(subfolderPath).isDirectory()) continue;
        const timestampFolders = fs.readdirSync(subfolderPath);
        for (const timestamp of timestampFolders) {
            const timestampPath = path.join(subfolderPath, timestamp);
            if (!fs.lstatSync(timestampPath).isDirectory()) continue;
            const detailsPath = path.join(timestampPath, "details.json");
            if (fs.existsSync(detailsPath)) {
                try {
                    const content = fs.readFileSync(detailsPath, "utf-8");
                    const json = JSON.parse(content);
                    json.directDetailsPath = path.join(
                        backupsDir,
                        subfolder,
                        timestamp,
                        "details.json",
                    );
                    json.directPath = path.join(
                        backupsDir,
                        subfolder,
                        timestamp,
                    );
                    json.templatePath = path.join(subfolder, timestamp);
                    detailsList.push(json);
                } catch (err) {
                    console.warn(
                        `Failed to parse details.json in ${subfolder}/${timestamp}:`,
                        err,
                    );
                }
            }
        }
    }
    return detailsList;
}

function getStorageLocations(req) {
    const rawStorageLocations =
        req.method === "POST"
            ? req.body?.storageLocations
            : req.query?.storageLocations;

    if (Array.isArray(rawStorageLocations)) {
        return rawStorageLocations;
    }

    if (typeof rawStorageLocations === "string") {
        try {
            const parsed = JSON.parse(rawStorageLocations);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    return [];
}

export async function POST(req, res) {
    try {
        const storageLocations = getStorageLocations(req);
        const defaultBackupsDir = path.join(process.cwd(), "backups");
        let allLocations = Array.isArray(storageLocations)
            ? [...storageLocations]
            : [];
        if (!allLocations.includes(defaultBackupsDir)) {
            allLocations.push(defaultBackupsDir);
        }
        allLocations = Array.from(new Set(allLocations));

        let allDetails = [];
        for (const dir of allLocations) {
            allDetails = allDetails.concat(getBackupDetailsFromDir(dir));
        }

        return res.json({
            backups: allDetails.sort(
                (a, b) => new Date(b.date) - new Date(a.date),
            ),
        });
    } catch (error) {
        console.error("Error reading backup details:", error);
        return res.status(500).json({ error: "Failed to list backup details" });
    }
}

export async function GET(req, res) {
    try {
        console.log("Received request for /api/backups/list");

        const storageLocations = getStorageLocations(req);
        const defaultBackupsDir = path.join(process.cwd(), "backups");

        console.log(
            "Storage locations from request:",
            storageLocations,
            defaultBackupsDir,
        );

        let allLocations = Array.isArray(storageLocations)
            ? [...storageLocations]
            : [];
        if (!allLocations.includes(defaultBackupsDir)) {
            allLocations.push(defaultBackupsDir);
        }
        allLocations = Array.from(new Set(allLocations));

        let allDetails = [];
        for (const dir of allLocations) {
            allDetails = allDetails.concat(getBackupDetailsFromDir(dir));
        }

        return res.json({
            backups: allDetails.sort(
                (a, b) => new Date(b.date) - new Date(a.date),
            ),
        });
    } catch (error) {
        console.error("Error reading backup details:", error);
        return res.status(500).json({ error: "Failed to list backup details" });
    }
}
