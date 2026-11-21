let baseUrl;

function browserApiUrl() {
    // The development web entry includes the actual backend address, including
    // the fallback port when the preferred port is already in use.
    const supplied = new URLSearchParams(window.location.search).get("api");
    if (supplied) {
        const address = new URL(supplied);
        if (
            address.protocol !== "http:" ||
            !["127.0.0.1", "localhost", "[::1]"].includes(address.hostname) ||
            address.username ||
            address.password
        ) {
            throw new Error(
                "The browser API address must be a local HTTP address.",
            );
        }
        return address.origin;
    }
    if (["http:", "https:"].includes(window.location.protocol)) {
        return window.location.origin;
    }
    throw new Error(
        "Open the app through its desktop window or local browser address.",
    );
}

export async function getApiBaseUrl() {
    if (!baseUrl) {
        baseUrl = window.electronAPI?.getApiUrl
            ? window.electronAPI.getApiUrl()
            : Promise.resolve().then(browserApiUrl);
    }
    return baseUrl;
}

export async function apiFetch(url, options) {
    const headers = new Headers(options?.headers);
    if (
        new URL(url, "http://localhost").pathname.startsWith(
            "/api/configuration",
        )
    ) {
        const token = await window.electronAPI?.getConfigurationToken?.();
        if (token) headers.set("X-Configuration-Token", token);
    }
    if (typeof options?.body === "string" && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    return window.fetch(new URL(url, await getApiBaseUrl()), {
        ...options,
        headers,
    });
}

export async function fetchJson(url, options) {
    const response = await apiFetch(url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    return data;
}
