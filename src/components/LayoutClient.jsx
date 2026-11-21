import { useEffect, useMemo } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    CssBaseline,
    ThemeProvider,
    useMediaQuery,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useSiteStore } from "./stores/useSiteStore";
import { createAppTheme } from "@/themes/createAppTheme";

export default function LayoutClient({ children }) {
    const termsOfUseAccepted = useSiteStore(
        (state) => state.termsOfUseAccepted,
    );
    const setTermsOfUseAccepted = useSiteStore(
        (state) => state.setTermsOfUseAccepted,
    );
    const storedDarkMode = useSiteStore((state) => state.darkMode);
    const colorMode = useSiteStore((state) => state.colorMode);
    const syncSystemColorMode = useSiteStore(
        (state) => state.syncSystemColorMode,
    );
    const systemDarkMode = useMediaQuery("(prefers-color-scheme: dark)", {
        noSsr: true,
    });
    const darkMode = colorMode === "system" ? systemDarkMode : storedDarkMode;
    useEffect(() => {
        syncSystemColorMode(systemDarkMode);
    }, [colorMode, systemDarkMode, syncSystemColorMode]);
    const selectedTheme = useSiteStore((state) => state.theme);
    const theme = useMemo(
        () => createAppTheme(selectedTheme, darkMode),
        [selectedTheme, darkMode],
    );

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline enableColorScheme />
            {!termsOfUseAccepted && (
                <Dialog
                    open
                    onClose={() => {}}
                >
                    <DialogTitle>Terms of Use</DialogTitle>
                    <DialogContent>
                        <Box>
                            This application is provided as open source software
                            for personal and educational use. By using this
                            application, you agree that:
                            <Box
                                component="ul"
                                sx={{ my: 1 }}
                            >
                                <li>
                                    The software is provided “as is”, without
                                    warranty of any kind.
                                </li>
                                <li>
                                    The authors and contributors are not liable
                                    for any damages or data loss resulting from
                                    the use of this application.
                                </li>
                                <li>
                                    You are responsible for complying with all
                                    applicable laws and regulations regarding
                                    your data and backups.
                                </li>
                                <li>
                                    You may use, modify, and distribute this
                                    software under the terms of the project’s
                                    open source license.
                                </li>
                            </Box>
                            If you do not agree to these terms, please do not
                            use this application.
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setTermsOfUseAccepted(true)}>
                            Accept
                        </Button>
                    </DialogActions>
                </Dialog>
            )}
            <LocalizationProvider dateAdapter={AdapterDateFns}>
                {children}
            </LocalizationProvider>
        </ThemeProvider>
    );
}
