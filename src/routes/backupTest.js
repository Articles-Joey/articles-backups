// Route handler for /api/backup-test
export function registerBackupTestRoute(app) {
    app.get("/api/backup-test", async (req, res) => {
        console.log("Received request for /api/backup-test");

        // Get source, destination, and 7z location
        const importFolderPath =
            req.query.importFolderPath || "F:/My Documents/Sites/games";
        const exportFolderPath =
            req.query.exportFolderPath || "E:/Articles Backups/Test";
        const sevenZipPath =
            req.query.sevenZipPath || "C:/Program Files/7-Zip/7z.exe"; // User can provide 7z.exe location
        const fs = await import("fs/promises");

        // Ensure export folder exists
        try {
            await fs.mkdir(exportFolderPath, { recursive: true });
        } catch (err) {
            return res.status(500).json({
                success: false,
                message: `Failed to create export folder: ${err.message}`,
                timestamp: new Date().toISOString(),
            });
        }

        // Prepare zip file name
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const zipFileName = `backup-${timestamp}.zip`;
        const zipFilePath = `${exportFolderPath}/${zipFileName}`;

        // Build 7z command
        // Exclude node_modules, .next, .git folders recursively
        // 7z a -tzip "zipFilePath" "importFolderPath\*" -xr!node_modules -xr!.next -xr!.git
        const { spawn } = await import("child_process");
        const args = [
            "a",
            "-tzip",
            zipFilePath,
            importFolderPath + "\\*",
            "-xr!node_modules",
            "-xr!.next",
            "-xr!.git",
        ];

        const child = spawn(sevenZipPath, args, { windowsHide: true });

        child.stdout.on("data", (data) => {
            const str = data.toString();
            process.stdout.write(str);
            // Optionally, parse and log progress lines
            const percentMatch = str.match(/(\d+)%/);
            if (percentMatch) {
                console.log(`7-Zip progress: ${percentMatch[1]}%`);
            }
        });
        child.stderr.on("data", (data) => {
            process.stderr.write(data.toString());
        });

        child.on("close", (code) => {
            if (code === 0) {
                res.json({
                    success: true,
                    message: `Backup created at: ${zipFilePath}`,
                    timestamp: new Date().toISOString(),
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: `7-Zip process exited with code ${code}`,
                    timestamp: new Date().toISOString(),
                });
            }
        });
    });
}
