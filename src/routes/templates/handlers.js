import fs from "node:fs/promises";
import path from "node:path";

const fail = (message, status = 400) =>
    Object.assign(new Error(message), { status });
function templateFile(req, fileName) {
    if (
        typeof fileName !== "string" ||
        !/^[^<>:"/\\|?*\x00-\x1f]+\.json$/.test(fileName) ||
        fileName.startsWith(".")
    )
        throw fail("Invalid template filename");
    return path.join(req.app.locals.dataDir, "backup-templates", fileName);
}
export async function list(req, res) {
    const templatesDir = path.join(req.app.locals.dataDir, "backup-templates");
    await fs.mkdir(templatesDir, { recursive: true });
    const templates = [];
    for (const file of await fs.readdir(templatesDir)) {
        if (!file.endsWith(".json")) continue;
        try {
            const fullPath = templateFile(req, file);
            const data = JSON.parse(await fs.readFile(fullPath, "utf8"));
            if (data.name) templates.push({ ...data, fullPath });
        } catch {
            /* Ignore unrelated or malformed template files. */
        }
    }
    res.json({ templates, templatesDir });
}
export async function create(req, res) {
    const { name } = req.body || {};
    if (typeof name !== "string" || !name.trim() || name !== name.trim())
        throw fail("Invalid name");
    const file = templateFile(req, name + ".json");
    await fs.mkdir(path.dirname(file), { recursive: true });
    try {
        await fs.writeFile(
            file,
            JSON.stringify({ name, locations: [] }, null, 2),
            { flag: "wx" },
        );
    } catch (error) {
        if (error.code === "EEXIST") throw fail("Template already exists", 409);
        throw error;
    }
    res.json({ success: true, file: path.basename(file) });
}
export async function edit(req, res) {
    const body = req.body || {};
    const file = templateFile(req, body.fileName);
    const data = JSON.parse(await fs.readFile(file, "utf8"));
    if ("locations" in body) {
        if (
            !Array.isArray(body.locations) ||
            body.locations.some(
                (p) => typeof p !== "string" || !path.isAbsolute(p),
            )
        )
            throw fail("Locations must be absolute paths");
        data.locations = body.locations;
    }
    if ("schedule_frequency" in body) {
        if (
            ![false, "None", "Daily", "Weekly", "Monthly", "Custom"].includes(
                body.schedule_frequency,
            )
        )
            throw fail("Invalid schedule frequency");
        data.schedule_frequency =
            body.schedule_frequency === "None"
                ? false
                : body.schedule_frequency;
    }
    if ("schedule_time" in body) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(body.schedule_time))
            throw fail("Invalid schedule time");
        data.schedule_time = body.schedule_time;
    }
    await fs.writeFile(file, JSON.stringify(data, null, 2));
    res.json({ success: true, file: body.fileName });
}
export async function remove(req, res) {
    await fs.unlink(templateFile(req, req.body?.fileName));
    res.json({ success: true });
}
