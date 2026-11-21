export function normalizeSourceLocation(input) {
    if (typeof input !== "string") return "";
    let value = input.trim();
    if (
        value.length >= 2 &&
        ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'")))
    ) {
        value = value.slice(1, -1).trim();
    }
    if (/^[a-zA-Z]:[\\/]/.test(value) || /^[\\/]{2}/.test(value))
        return value.replace(/\//g, "\\");
    return value;
}

export function isAbsoluteSourceLocation(value) {
    if (typeof value !== "string" || !value.trim()) return false;
    return (
        /^[a-zA-Z]:[\\/]/.test(value) ||
        /^[\\/]{2}[^\\/]+[\\/][^\\/]+(?:[\\/]|$)/.test(value) ||
        (value.startsWith("/") && !value.startsWith("//"))
    );
}
