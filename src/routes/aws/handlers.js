import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import fs from "node:fs/promises";
const run = promisify(execFile);
function s3(value) {
    if (typeof value !== "string" || !/^s3:\/\/[^/\s]+/.test(value))
        throw Object.assign(new Error("A valid s3:// URI is required"), {
            status: 400,
        });
    return value.replace(/\\/g, "/");
}
async function aws(args) {
    return run("aws", args, { windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
}
export async function version(req, res) {
    try {
        const { stdout, stderr } = await aws(["--version"]);
        res.json({ version: (stdout || stderr).trim() });
    } catch {
        res.json({ version: null, error: "AWS CLI is not available" });
    }
}
export async function list(req, res) {
    const uri = s3(req.body?.s3Uri || req.query.s3Uri);
    const [, bucket, prefix = ""] = uri.match(/^s3:\/\/([^/]+)\/?(.*)$/);
    const { stdout } = await aws([
        "s3api",
        "list-objects-v2",
        "--bucket",
        bucket,
        "--prefix",
        prefix,
        "--output",
        "json",
    ]);
    const data = JSON.parse(stdout);
    res.json({
        success: true,
        files: (data.Contents || [])
            .filter((o) => !o.Key.endsWith("/"))
            .map((o) => ({
                key: o.Key,
                lastModified: o.LastModified,
                size: o.Size,
                sizeUnit: "bytes",
            })),
    });
}
export async function upload(req, res) {
    const { localPath, templatePath = "" } = req.body || {};
    const uri = s3(req.body?.s3Uri);
    if (typeof localPath !== "string" || !path.isAbsolute(localPath))
        throw Object.assign(new Error("An absolute localPath is required"), {
            status: 400,
        });
    if (
        typeof templatePath !== "string" ||
        templatePath.split(/[\\/]/).includes("..")
    )
        throw Object.assign(new Error("Invalid templatePath"), { status: 400 });
    const destination =
        uri.replace(/\/$/, "") +
        "/" +
        templatePath.replace(/\\/g, "/").replace(/^\//, "");
    const stat = await fs.stat(localPath);
    const { stdout } = await aws([
        "s3",
        "cp",
        localPath,
        destination,
        ...(stat.isDirectory() ? ["--recursive"] : []),
    ]);
    res.json({ success: true, output: stdout });
}
