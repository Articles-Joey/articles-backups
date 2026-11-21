import fs from "node:fs/promises";
import { createReadStream, createWriteStream } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pipeline } from "node:stream/promises";

async function collect(folder) {
    const files = [];
    for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) continue;
        const file = path.join(folder, entry.name);
        if (entry.isDirectory()) files.push(...(await collect(file)));
        else files.push(file);
    }
    return files;
}
export async function transform(req, res, decrypt = false) {
    const { filePath } = req.body || {};
    if (typeof filePath !== "string" || !path.isAbsolute(filePath))
        return res
            .status(400)
            .json({ error: "An absolute file or folder path is required" });
    const stat = await fs.stat(filePath);
    let files;
    if (stat.isDirectory()) {
        files = (await collect(filePath)).filter((file) => {
            const rel = path.relative(filePath, file);
            return (
                rel === (decrypt ? "data.zip.enc" : "data.zip") ||
                rel.startsWith("data" + path.sep)
            );
        });
    } else files = [filePath];
    files = files.filter((file) =>
        decrypt
            ? file.endsWith(".enc")
            : !file.endsWith(".enc") && !file.endsWith(".partial"),
    );
    const key = crypto.scryptSync(
        process.env.ENCRYPTION_PLAINTEXT_PASSWORD || "test",
        "salt",
        32,
    );
    const results = [];
    for (const source of files) {
        const target = decrypt ? source.slice(0, -4) : source + ".enc";
        const temporary = target + ".partial";
        let iv;
        if (decrypt) {
            if ((await fs.stat(source)).size < 32)
                throw new Error("Invalid encrypted file");
            const handle = await fs.open(source, "r");
            try {
                iv = Buffer.alloc(16);
                await handle.read(iv, 0, 16, 0);
            } finally {
                await handle.close();
            }
        } else iv = crypto.randomBytes(16);
        try {
            await fs.access(target);
            throw new Error("Output already exists: " + target);
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
        }
        try {
            const cipher = decrypt
                ? crypto.createDecipheriv("aes-256-cbc", key, iv)
                : crypto.createCipheriv("aes-256-cbc", key, iv);
            const output = createWriteStream(temporary, { flags: "wx" });
            if (!decrypt) output.write(iv);
            await pipeline(
                createReadStream(source, decrypt ? { start: 16 } : {}),
                cipher,
                output,
            );
            await fs.rename(temporary, target);
            await fs.unlink(source);
            results.push(
                decrypt ? { decryptedPath: target } : { encryptedPath: target },
            );
        } catch (error) {
            await fs.rm(temporary, { force: true }).catch(() => {});
            throw error;
        }
    }
    if (stat.isDirectory()) {
        const metadata = path.join(filePath, "details.json");
        let data;
        try {
            data = JSON.parse(await fs.readFile(metadata, "utf8"));
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
        }
        if (data) {
            data.encrypted = !decrypt;
            data.encryption_method = decrypt ? false : "aes-256-cbc";
            await fs.writeFile(metadata, JSON.stringify(data, null, 2));
        }
    }
    res.json({ success: true, results });
}
