import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { parseEnv } from "node:util";
import { createHash, randomUUID } from "node:crypto";

const invalid = (message) => Object.assign(new Error(message), { status: 400 });
const revisionOf = (source, sampleSource) =>
    createHash("sha256")
        .update(JSON.stringify([source, sampleSource]))
        .digest("hex");
function validateValues(values) {
    if (!values || typeof values !== "object" || Array.isArray(values))
        throw invalid("Expected a values object");
    for (const [name, value] of Object.entries(values)) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name))
            throw invalid("Invalid variable name: " + name);
        if (
            typeof value !== "string" ||
            value.includes("\0") ||
            value.length > 32767
        )
            throw invalid("Invalid value for " + name);
        if (name === "ENCRYPTION_PLAINTEXT_PASSWORD" && !value)
            throw invalid("The encryption password cannot be empty");
    }
}
function quoteValue(value) {
    for (const quote of ["'", String.fromCharCode(96), '"']) {
        if (!value.includes(quote)) return quote + value + quote;
    }
    if (
        !/[#\r\n]/.test(value) &&
        value === value.trim() &&
        !['"', "'", String.fromCharCode(96)].includes(value[0])
    )
        return value;
    throw invalid(
        "This value cannot be represented safely in an environment file",
    );
}
function updateSource(source, values) {
    const remaining = new Map(Object.entries(values));
    const originalValues = parseEnv(source);
    const assignment =
        /^([ \t]*(?:export[ \t]+)?([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*)(?:"[^"]*"|'[^']*'|\x60[^\x60]*\x60|[^#\r\n]*?)([ \t]*(?:#[^\r\n]*)?)(\r?)$/gm;
    let next = source.replace(
        assignment,
        (line, prefix, name, suffix, carriageReturn) => {
            if (!Object.hasOwn(values, name)) return line;
            remaining.delete(name);
            if (originalValues[name] === values[name]) return line;
            return prefix + quoteValue(values[name]) + suffix + carriageReturn;
        },
    );
    const newline = source.includes("\r\n") ? "\r\n" : "\n";
    if (remaining.size && next && !next.endsWith("\n")) next += newline;
    for (const [name, value] of remaining)
        next += name + "=" + quoteValue(value) + newline;
    const parsed = parseEnv(next);
    for (const [name, value] of Object.entries(values)) {
        if (parsed[name] !== value)
            throw invalid("Could not serialize value for " + name);
    }
    return next;
}
export async function createConfigurationRouter({
    directory,
    sampleDirectory = directory,
    token,
}) {
    const filename = path.join(directory, ".env.local");
    const sampleFilename = path.join(sampleDirectory, ".env.sample");
    async function readOptional(filename) {
        try {
            return await fs.readFile(filename, "utf8");
        } catch (error) {
            if (error.code === "ENOENT") return "";
            throw error;
        }
    }
    async function readConfiguration() {
        const [source, sampleSource] = await Promise.all([
            readOptional(filename),
            readOptional(sampleFilename),
        ]);
        return {
            source,
            sampleSource,
            values: parseEnv(source),
            sampleValues: parseEnv(sampleSource),
            revision: revisionOf(source, sampleSource),
        };
    }
    function apply(values) {
        for (const [name, value] of Object.entries(values))
            process.env[name] = value;
    }
    const initial = await readConfiguration();
    apply(initial.values);
    function snapshot(configuration) {
        const names = [
            ...new Set([
                ...Object.keys(configuration.sampleValues),
                ...Object.keys(configuration.values),
            ]),
        ].sort();
        return {
            revision: configuration.revision,
            variables: names.map((name) => ({
                name,
                value: configuration.values[name] ?? "",
                definedInSample: Object.hasOwn(
                    configuration.sampleValues,
                    name,
                ),
                configured: Object.hasOwn(configuration.values, name),
                sensitive: /PASSWORD|SECRET|TOKEN|KEY|CREDENTIAL/i.test(name),
                description:
                    name === "ENCRYPTION_PLAINTEXT_PASSWORD"
                        ? "Existing backups require the password used when they were encrypted."
                        : /^(VITE_|NODE_ENV$)/.test(name)
                          ? "Build setting. Restart development or rebuild the packaged app to apply changes."
                          : "Applied to this app and inherited by processes it launches.",
            })),
        };
    }
    const router = express.Router();
    router.use((req, res, next) => {
        res.set("Cache-Control", "no-store");
        if (!token || req.get("X-Configuration-Token") !== token)
            return res.status(403).json({
                error: "Open Configuration inside the app to access these settings",
            });
        next();
    });
    router.get("/", async (req, res) =>
        res.json(snapshot(await readConfiguration())),
    );
    let pendingSave = Promise.resolve();
    router.post("/", async (req, res) => {
        const values = req.body?.values;
        validateValues(values);
        const operation = pendingSave.then(async () => {
            const current = await readConfiguration();
            if (req.body?.revision !== current.revision)
                throw Object.assign(
                    new Error(
                        "Configuration changed since it was loaded. Reload before saving.",
                    ),
                    { status: 409 },
                );
            const source = updateSource(current.source, values);
            await fs.mkdir(directory, { recursive: true });
            const temporary = filename + "." + randomUUID() + ".tmp";
            try {
                await fs.writeFile(temporary, source, {
                    mode: 0o600,
                    flag: "wx",
                });
                await fs.rename(temporary, filename);
            } catch (error) {
                await fs.rm(temporary, { force: true }).catch(() => {});
                throw error;
            }
            const next = {
                ...current,
                source,
                values: parseEnv(source),
                revision: revisionOf(source, current.sampleSource),
            };
            apply(next.values);
            return { success: true, ...snapshot(next) };
        });
        pendingSave = operation.catch(() => {});
        res.json(await operation);
    });
    return router;
}
