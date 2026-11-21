import { prepareNativeThemeIcon } from "@/lib/nativeThemeIcon";
import { useEffect } from "react";
import { useSiteStore } from "@/components/stores/useSiteStore";
import { normalizeTheme } from "@/themes/catalog";

export default function DarkModeHandler() {
    const removeBranding = useSiteStore(
        (state) => state.removeBranding ?? false,
    );
    const darkMode = useSiteStore((state) => state.darkMode);
    const selectedTheme = useSiteStore((state) => state.theme);

    useEffect(() => {
        // Electron mirrors document title changes to the native window title.
        document.title = removeBranding
            ? "Backups"
            : "Backups | Articles Media";
    }, [removeBranding]);

    useEffect(() => {
        document.body.classList.toggle("dark-mode", darkMode);
        document.documentElement.dataset.appTheme =
            normalizeTheme(selectedTheme);
    }, [darkMode, selectedTheme]);

    useEffect(() => {
        if (!window.electronAPI?.setThemeIcon) return;
        let active = true;
        const theme = normalizeTheme(selectedTheme);
        async function updateIcon() {
            try {
                const dataUrl = await prepareNativeThemeIcon(theme, darkMode);
                if (active && dataUrl)
                    await window.electronAPI.setThemeIcon({ theme, dataUrl });
            } catch (error) {
                console.warn(
                    "Could not update window/tray icon:",
                    error.message,
                );
            }
        }
        updateIcon();
        return () => {
            active = false;
        };
    }, [selectedTheme, darkMode]);

    return null;
}
