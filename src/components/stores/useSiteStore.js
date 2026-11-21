import { normalizeTheme } from "@/themes/catalog";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useSiteStore = create()(
    persist(
        (set, get) => ({
            resetStore: () =>
                set({
                    count: 0,
                    termsOfUseAccepted: false,
                }),

            count: 0,
            addCount: () => set({ count: get().count + 1 }),

            termsOfUseAccepted: false,
            setTermsOfUseAccepted: (value) =>
                set({ termsOfUseAccepted: value }),

            storageLocations: [],
            setStorageLocations: (value) => set({ storageLocations: value }),
            removeStorageLocation: (index) => {
                const current = get().storageLocations;
                const updated = current.filter((_, i) => i !== index);
                set({ storageLocations: updated });
            },

            awsUploadLocation: "",
            setAwsUploadLocation: (value) => set({ awsUploadLocation: value }),

            removeBranding: false,
            setRemoveBranding: (value) =>
                set({ removeBranding: Boolean(value) }),

            theme: "articles-media",
            setTheme: (value) => set({ theme: normalizeTheme(value) }),

            colorMode: null,
            darkMode: true,
            setColorMode: (value) => {
                if (!["system", "light", "dark"].includes(value)) return;
                const darkMode =
                    value === "system"
                        ? window.matchMedia("(prefers-color-scheme: dark)")
                              .matches
                        : value === "dark";
                set({ colorMode: value, darkMode });
            },
            syncSystemColorMode: (darkMode) => {
                if (get().colorMode === "system" && get().darkMode !== darkMode)
                    set({ darkMode });
            },
            toggleDarkMode: () => {
                const darkMode = !get().darkMode;
                set({ darkMode, colorMode: darkMode ? "dark" : "light" });
            },

            backupsScheduling: true,
            toggleBackupsScheduling: (value) => {
                const current = get().backupsScheduling;
                set({ backupsScheduling: !current });
            },

            showChecklist: true,
            setShowChecklist: (value) => set({ showChecklist: value }),
        }),
        {
            name: "useSiteStore", // name of the item in the storage (must be unique)
            //   storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
        },
    ),
);
