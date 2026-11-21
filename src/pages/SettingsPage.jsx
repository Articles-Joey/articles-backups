import { apiFetch as fetch } from "@/lib/api";
import { useState, useEffect } from "react";

import { Box, Button } from "@mui/material";

export default function SettingsPage() {
    const [isAutoStart, setIsAutoStart] = useState(false);

    useEffect(() => {
        if (window.electronAPI) {
            window.electronAPI.getAutostartSettings().then(setIsAutoStart);
        }
    }, []);

    const toggleAutoStart = async (enable) => {
        if (window.electronAPI) {
            const newState =
                await window.electronAPI.setAutostartSettings(enable);
            setIsAutoStart(newState);
        }
    };

    // console.log(
    //     '👋 React Component',
    // );

    return (
        <Box sx={{ p: 0, maxWidth: 1200, mx: "auto" }}>
            <h1>Settings Page</h1>
            <p>The page that controls it all.</p>

            <div>API Test</div>

            <Button
                variant="contained"
                sx={{ mb: 2 }}
                onClick={() => {
                    fetch("/api/test")
                        .then((response) => response.json())
                        .then((data) => {
                            alert(`API Response: ${JSON.stringify(data)}`);
                        })
                        .catch((error) => {
                            alert(`API Error: ${error}`);
                        });
                }}
            >
                Test API
            </Button>

            <Button
                variant="contained"
                sx={{ mb: 2 }}
                onClick={() => {
                    fetch("/api/backup-test")
                        .then((response) => response.json())
                        .then((data) => {
                            alert(`API Response: ${JSON.stringify(data)}`);
                        })
                        .catch((error) => {
                            alert(`API Error: ${error}`);
                        });
                }}
            >
                Test Folder
            </Button>

            <div>Autostart Service</div>
            <Box sx={{ mb: 1, fontSize: "0.875rem", color: "text.secondary" }}>
                Current Status: {isAutoStart ? "Enabled" : "Disabled"}
            </Box>

            <Button
                variant="contained"
                color="error"
                sx={{ mr: 1 }}
                onClick={() => toggleAutoStart(false)}
                disabled={!isAutoStart}
            >
                Disable
            </Button>
            <Button
                variant="contained"
                color="success"
                onClick={() => toggleAutoStart(true)}
                disabled={isAutoStart}
            >
                Enable
            </Button>
        </Box>
    );
}
