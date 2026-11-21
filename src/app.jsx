import { Box } from "@mui/material";
import { createRoot } from "react-dom/client";
import { HashRouter, Navigate, Route, Routes } from "react-router";
import LayoutClient from "./components/LayoutClient";
import Navbar from "./components/layout/Navbar";
import DarkModeHandler from "./components/layout/DarkModeHandler";
import LandingPage from "./pages/Landing/page";
import BackupsPage from "./pages/Backups/page";
import SchedulePage from "./pages/SchedulePage";
import SettingsPage from "./pages/Settings/page";
import DocsPage from "./pages/DocsPage";

export default function App() {
    return (
        <HashRouter>
            <LayoutClient>
                <DarkModeHandler />
                <Navbar />
                <Box
                    sx={{ pt: "var(--app-navbar-height)", minHeight: "100dvh" }}
                >
                    <Routes>
                        <Route
                            path="/"
                            element={<LandingPage />}
                        />
                        <Route
                            path="/backups"
                            element={<BackupsPage />}
                        />
                        <Route
                            path="/schedule"
                            element={<SchedulePage />}
                        />
                        <Route
                            path="/settings"
                            element={<SettingsPage />}
                        />
                        <Route
                            path="/docs"
                            element={<DocsPage />}
                        />
                        <Route
                            path="*"
                            element={
                                <Navigate
                                    to="/"
                                    replace
                                />
                            }
                        />
                    </Routes>
                </Box>
            </LayoutClient>
        </HashRouter>
    );
}

createRoot(document.body).render(<App />);
