import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Chip,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Divider,
    FormControlLabel,
    Paper,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    Typography,
    MenuItem,
} from "@mui/material";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import StorageOutlinedIcon from "@mui/icons-material/StorageOutlined";
import CloudOutlinedIcon from "@mui/icons-material/CloudOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { useSiteStore } from "@/components/stores/useSiteStore";
import { useInstallLocation } from "@/components/hooks/useInstallLocation";
import useAwsVersion from "@/components/hooks/useAwsVersion";
import SetupChecklist from "./SetupChecklist";
import ConfigurationPanel from "./ConfigurationPanel";
import { APP_THEMES, normalizeTheme } from "@/themes/catalog";
import { getApiBaseUrl } from "@/lib/api";

const sections = [
    {
        value: "general",
        label: "General",
        description: "Appearance, startup, and backup setup.",
        icon: <SettingsOutlinedIcon />,
    },
    {
        value: "locations",
        label: "Locations",
        description: "Choose where your backup copies are stored.",
        icon: <StorageOutlinedIcon />,
    },
    {
        value: "cloud",
        label: "Cloud Providers",
        description: "Configure your cloud backup destination.",
        icon: <CloudOutlinedIcon />,
    },
    {
        value: "configuration",
        label: "Configuration",
        description: "Fetch and update application environment variables.",
        icon: <TuneOutlinedIcon />,
    },
];

export default function SettingsPage() {
    const [tab, setTab] = useState("general");
    const [isQuitting, setIsQuitting] = useState(false);
    const [isRestarting, setIsRestarting] = useState(false);
    const [restartError, setRestartError] = useState("");
    const [quitError, setQuitError] = useState("");
    const [browserUrl, setBrowserUrl] = useState("");
    const [browserError, setBrowserError] = useState("");
    const section = sections.find((item) => item.value === tab);
    const storageLocations = useSiteStore((state) => state.storageLocations);
    const setStorageLocations = useSiteStore(
        (state) => state.setStorageLocations,
    );
    const removeStorageLocation = useSiteStore(
        (state) => state.removeStorageLocation,
    );
    const awsUploadLocation = useSiteStore((state) => state.awsUploadLocation);
    const setAwsUploadLocation = useSiteStore(
        (state) => state.setAwsUploadLocation,
    );
    const selectedTheme = normalizeTheme(useSiteStore((state) => state.theme));
    const setTheme = useSiteStore((state) => state.setTheme);
    const removeBranding = useSiteStore(
        (state) => state.removeBranding ?? false,
    );
    const setRemoveBranding = useSiteStore((state) => state.setRemoveBranding);
    const colorMode = useSiteStore(
        (state) => state.colorMode ?? (state.darkMode ? "dark" : "light"),
    );
    const setColorMode = useSiteStore((state) => state.setColorMode);
    const resetStore = useSiteStore((state) => state.resetStore);
    const { data: installLocation } = useInstallLocation();
    const { version: awsVersion, isLoading: awsLoading } = useAwsVersion();
    const [autoLaunch, setAutoLaunch] = useState(false);
    const [startupBusy, setStartupBusy] = useState(true);
    const [startupError, setStartupError] = useState("");
    const [newLocation, setNewLocation] = useState("");
    const [confirmRemove, setConfirmRemove] = useState(null);
    const normalizedLocation = newLocation.trim().replace(/\//g, "\\");
    const validLocation =
        /^[a-zA-Z]:\\/.test(normalizedLocation) ||
        /^\\\\[^\\]+\\[^\\]+(?:\\|$)/.test(normalizedLocation);
    const comparable = (value) =>
        value.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
    const duplicateLocation =
        Boolean(normalizedLocation) &&
        [installLocation, ...storageLocations]
            .filter(Boolean)
            .some(
                (value) => comparable(value) === comparable(normalizedLocation),
            );

    useEffect(() => {
        let active = true;
        async function loadStartup() {
            try {
                if (!window.electronAPI?.getAutostartSettings) return;
                const enabled = await window.electronAPI.getAutostartSettings();
                if (active) setAutoLaunch(enabled);
            } catch (error) {
                if (active) setStartupError(error.message);
            } finally {
                if (active) setStartupBusy(false);
            }
        }
        getApiBaseUrl()
            .then((url) => {
                if (active) setBrowserUrl(url);
            })
            .catch((error) => {
                if (active) setBrowserError(error.message);
            });
        loadStartup();
        return () => {
            active = false;
        };
    }, []);

    async function changeStartup(enabled) {
        setStartupBusy(true);
        setStartupError("");
        try {
            setAutoLaunch(
                await window.electronAPI.setAutostartSettings(enabled),
            );
        } catch (error) {
            setStartupError(error.message);
        } finally {
            setStartupBusy(false);
        }
    }

    async function restartApplication() {
        if (isRestarting || isQuitting) return;
        setIsRestarting(true);
        setRestartError("");
        setQuitError("");
        try {
            if (!window.electronAPI?.restartApplication) {
                throw new Error(
                    "Restart the desktop app manually once to enable Restart Application.",
                );
            }
            await window.electronAPI.restartApplication();
        } catch (error) {
            setRestartError(
                error.message || "Could not restart the application.",
            );
            setIsRestarting(false);
        }
    }

    async function exitApplication() {
        if (isRestarting || isQuitting) return;
        setRestartError("");
        setIsQuitting(true);
        setQuitError("");
        try {
            if (!window.electronAPI?.quitApplication) {
                throw new Error(
                    "Restart the desktop app to enable Exit Application.",
                );
            }
            await window.electronAPI.quitApplication();
        } catch (error) {
            setQuitError(error.message || "Could not exit the application.");
            setIsQuitting(false);
        }
    }

    function addLocation(event) {
        event.preventDefault();
        if (!validLocation || duplicateLocation) return;
        setStorageLocations([...storageLocations, normalizedLocation]);
        setNewLocation("");
    }

    return (
        <Container
            component="main"
            maxWidth="lg"
            sx={{ py: 4 }}
        >
            <Typography
                component="h1"
                variant="h4"
                sx={{ mb: 1 }}
            >
                Settings
            </Typography>
            <Typography
                color="text.secondary"
                sx={{ mb: 3 }}
            >
                Manage your app, backup destinations, and configuration.
            </Typography>
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "minmax(0, 1fr)",
                        sm: "220px minmax(0, 1fr)",
                    },
                    gap: 3,
                    alignItems: "start",
                }}
            >
                <Paper
                    component="nav"
                    aria-label="Settings sections"
                    variant="outlined"
                    sx={{
                        p: 1,
                        position: { sm: "sticky" },
                        top: { sm: "calc(var(--app-navbar-height) + 24px)" },
                    }}
                >
                    <Tabs
                        orientation="vertical"
                        value={tab}
                        onChange={(_, value) => setTab(value)}
                        aria-label="Settings"
                        sx={{
                            "& .MuiTabs-indicator": { left: 0 },
                            "& .MuiTab-root": {
                                justifyContent: "flex-start",
                                textAlign: "left",
                                minHeight: 52,
                                textTransform: "none",
                            },
                        }}
                    >
                        {sections.map((item) => (
                            <Tab
                                key={item.value}
                                value={item.value}
                                label={item.label}
                                icon={item.icon}
                                iconPosition="start"
                                id={"settings-tab-" + item.value}
                                aria-controls={"settings-panel-" + item.value}
                            />
                        ))}
                    </Tabs>
                    <Divider sx={{ mt: 2, mb: 1 }} />
                    <Button
                        fullWidth
                        startIcon={<RestartAltIcon />}
                        loading={isRestarting}
                        loadingPosition="start"
                        onClick={restartApplication}
                        disabled={
                            isQuitting ||
                            !window.electronAPI?.restartApplication
                        }
                        sx={{
                            justifyContent: "flex-start",
                            textTransform: "none",
                            fontSize: 14,
                            mb: 1,
                        }}
                    >
                        Restart Application
                    </Button>
                    <Button
                        fullWidth
                        color="error"
                        startIcon={<PowerSettingsNewIcon />}
                        loading={isQuitting}
                        loadingPosition="start"
                        onClick={exitApplication}
                        disabled={
                            isRestarting || !window.electronAPI?.quitApplication
                        }
                        sx={{
                            justifyContent: "flex-start",
                            textTransform: "none",
                            fontSize: 14,
                        }}
                    >
                        Exit Application
                    </Button>
                    {!window.electronAPI && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ px: 1, mt: 1 }}
                        >
                            Use Restart or Quit in the app’s tray menu to
                            control the server.
                        </Typography>
                    )}
                    {restartError && (
                        <Alert
                            severity="error"
                            sx={{ mt: 1 }}
                        >
                            {restartError}
                        </Alert>
                    )}
                    {quitError && (
                        <Alert
                            severity="error"
                            sx={{ mt: 1 }}
                        >
                            {quitError}
                        </Alert>
                    )}
                </Paper>

                <Paper
                    role="tabpanel"
                    id={"settings-panel-" + tab}
                    aria-labelledby={"settings-tab-" + tab}
                    variant="outlined"
                    sx={{ p: { xs: 2, md: 3 }, minWidth: 0 }}
                >
                    <Typography
                        component="h2"
                        variant="h6"
                        gutterBottom
                    >
                        {section.label}
                    </Typography>
                    <Typography
                        color="text.secondary"
                        sx={{ mb: 3 }}
                    >
                        {section.description}
                    </Typography>

                    {tab === "general" && (
                        <Stack spacing={3}>
                            {startupError && (
                                <Alert severity="error">{startupError}</Alert>
                            )}
                            <TextField
                                select
                                label="Theme"
                                value={selectedTheme}
                                onChange={(event) =>
                                    setTheme(event.target.value)
                                }
                                fullWidth
                                helperText={
                                    APP_THEMES.find(
                                        (theme) =>
                                            theme.value === selectedTheme,
                                    ).description
                                }
                            >
                                {APP_THEMES.map((theme) => (
                                    <MenuItem
                                        key={theme.value}
                                        value={theme.value}
                                    >
                                        {theme.label}
                                    </MenuItem>
                                ))}
                            </TextField>
                            <Box>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={removeBranding}
                                            onChange={(_, enabled) =>
                                                setRemoveBranding(enabled)
                                            }
                                        />
                                    }
                                    label="Remove Branding"
                                />
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Hide “By Articles Media” next to Backups in
                                    the navigation bar.
                                </Typography>
                            </Box>
                            <TextField
                                select
                                label="Appearance"
                                value={colorMode}
                                onChange={(event) =>
                                    setColorMode(event.target.value)
                                }
                                fullWidth
                                helperText="System follows your device’s light or dark appearance automatically."
                            >
                                <MenuItem value="system">System</MenuItem>
                                <MenuItem value="light">Light</MenuItem>
                                <MenuItem value="dark">Dark</MenuItem>
                            </TextField>
                            <Box>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={autoLaunch}
                                            disabled={
                                                startupBusy ||
                                                !window.electronAPI
                                                    ?.setAutostartSettings
                                            }
                                            onChange={(_, enabled) =>
                                                changeStartup(enabled)
                                            }
                                        />
                                    }
                                    label="Start on system boot"
                                />
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Launch Articles Backups when you sign in.
                                </Typography>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: 600, mb: 1 }}
                                >
                                    Browser access
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mb: 1 }}
                                >
                                    Open the local website while Articles
                                    Backups is running.
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        overflowWrap: "anywhere",
                                        userSelect: "text",
                                        mb: 1.5,
                                    }}
                                >
                                    {browserUrl || "Loading browser address…"}
                                </Typography>
                                <Button
                                    component="a"
                                    href={browserUrl || undefined}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="outlined"
                                    disabled={!browserUrl}
                                    onClick={async (event) => {
                                        if (!window.electronAPI) return;
                                        event.preventDefault();
                                        setBrowserError("");
                                        try {
                                            if (
                                                !window.electronAPI
                                                    .openInBrowser
                                            ) {
                                                throw new Error(
                                                    "Restart the desktop app to enable browser access.",
                                                );
                                            }
                                            await window.electronAPI.openInBrowser();
                                        } catch (error) {
                                            setBrowserError(
                                                error.message ||
                                                    "Could not open the browser.",
                                            );
                                        }
                                    }}
                                >
                                    Open in Browser
                                </Button>
                                {browserError && (
                                    <Alert
                                        severity="error"
                                        sx={{ mt: 1 }}
                                    >
                                        {browserError}
                                    </Alert>
                                )}
                            </Box>
                            <Divider />
                            <SetupChecklist />
                            <Box>
                                <Button
                                    variant="outlined"
                                    onClick={resetStore}
                                >
                                    Review terms of use
                                </Button>
                            </Box>
                        </Stack>
                    )}

                    {tab === "locations" && (
                        <Stack spacing={3}>
                            <Box>
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    gap={1}
                                    sx={{ mb: 1 }}
                                >
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight={600}
                                    >
                                        Default backup location
                                    </Typography>
                                    <Chip
                                        label="Default"
                                        size="small"
                                        variant="outlined"
                                    />
                                </Stack>
                                <Typography
                                    variant="body2"
                                    sx={{ overflowWrap: "anywhere" }}
                                >
                                    {installLocation || "Loading location…"}
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mt: 1 }}
                                >
                                    Backups are stored in a backups subfolder.
                                    The default location stays available.
                                </Typography>
                            </Box>
                            <Divider />
                            <Box>
                                <Typography
                                    variant="subtitle1"
                                    fontWeight={600}
                                    sx={{ mb: 1 }}
                                >
                                    Additional backup locations
                                </Typography>
                                {storageLocations.length ? (
                                    <Stack spacing={1}>
                                        {storageLocations.map(
                                            (location, index) => (
                                                <Box
                                                    key={location}
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 2,
                                                        border: "1px solid",
                                                        borderColor: "divider",
                                                        borderRadius: 1,
                                                        p: 1.5,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            flex: 1,
                                                            minWidth: 0,
                                                            overflowWrap:
                                                                "anywhere",
                                                        }}
                                                    >
                                                        {location}
                                                    </Typography>
                                                    <Button
                                                        color="error"
                                                        size="small"
                                                        onClick={() =>
                                                            setConfirmRemove(
                                                                index,
                                                            )
                                                        }
                                                    >
                                                        Remove
                                                    </Button>
                                                </Box>
                                            ),
                                        )}
                                    </Stack>
                                ) : (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        No additional locations yet.
                                    </Typography>
                                )}
                            </Box>
                            <Stack
                                component="form"
                                onSubmit={addLocation}
                                spacing={1.5}
                            >
                                <TextField
                                    label="Backup location"
                                    size="small"
                                    fullWidth
                                    value={newLocation}
                                    onChange={(event) =>
                                        setNewLocation(event.target.value)
                                    }
                                    error={
                                        Boolean(newLocation.trim()) &&
                                        (!validLocation || duplicateLocation)
                                    }
                                    helperText={
                                        duplicateLocation
                                            ? "This location is already available."
                                            : "Enter a drive path or network share. Either slash style works."
                                    }
                                />
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={
                                        !validLocation || duplicateLocation
                                    }
                                    sx={{ alignSelf: "flex-start" }}
                                >
                                    Add location
                                </Button>
                            </Stack>
                        </Stack>
                    )}

                    {tab === "cloud" && (
                        <Stack spacing={3}>
                            <Box>
                                <Stack
                                    direction="row"
                                    alignItems="center"
                                    gap={1}
                                    sx={{ mb: 1 }}
                                >
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight={600}
                                    >
                                        AWS S3
                                    </Typography>
                                    <Chip
                                        size="small"
                                        label={
                                            awsLoading
                                                ? "Checking CLI…"
                                                : awsVersion
                                                  ? "CLI available"
                                                  : "CLI not found"
                                        }
                                        color={
                                            awsVersion ? "success" : "default"
                                        }
                                        variant="outlined"
                                    />
                                </Stack>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mb: 2 }}
                                >
                                    Install and configure the AWS CLI, then
                                    choose the bucket and optional prefix for
                                    uploads.
                                </Typography>
                                {awsVersion && (
                                    <Typography
                                        variant="caption"
                                        component="p"
                                        sx={{ mb: 2 }}
                                    >
                                        {awsVersion}
                                    </Typography>
                                )}
                                <TextField
                                    label="AWS upload location (S3 URI)"
                                    placeholder="s3://my-bucket/backups/"
                                    value={awsUploadLocation}
                                    onChange={(event) =>
                                        setAwsUploadLocation(event.target.value)
                                    }
                                    fullWidth
                                    size="small"
                                    helperText="Saved automatically. Choose S3 when creating a backup to upload it."
                                />
                            </Box>
                            <Divider />
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Articles Media FS and Cloudflare R2 are not
                                available yet.
                            </Typography>
                        </Stack>
                    )}

                    {tab === "configuration" && <ConfigurationPanel />}
                </Paper>
            </Box>

            <Dialog
                open={confirmRemove !== null}
                onClose={() => setConfirmRemove(null)}
                aria-labelledby="remove-location-title"
            >
                <DialogTitle id="remove-location-title">
                    Remove backup location?
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        This removes the destination from Settings. Existing
                        backup files stay in place.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmRemove(null)}>
                        Cancel
                    </Button>
                    <Button
                        color="error"
                        onClick={() => {
                            removeStorageLocation(confirmRemove);
                            setConfirmRemove(null);
                        }}
                    >
                        Remove
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
