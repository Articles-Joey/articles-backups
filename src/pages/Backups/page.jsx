import { isAbsoluteSourceLocation } from "@/lib/sourceLocations";
import { apiFetch as fetch } from "@/lib/api";
("use client");

import {
    Alert,
    Box,
    Button,
    Card,
    CircularProgress,
    Stack,
    TextField,
    Tooltip,
    Typography,
    Modal,
    MenuItem,
} from "@mui/material";
import { useEffect, useState, useMemo } from "react";

import { useBackupTemplates } from "@/components/hooks/useBackupTemplates";

import FindInPageIcon from "@mui/icons-material/FindInPage";
import RefreshIcon from "@mui/icons-material/Refresh";

import { useBackups } from "@/components/hooks/useBackups";
import BackupsList from "./BackupsList";
import { filesize } from "filesize";
import { useSiteStore } from "@/components/stores/useSiteStore";
import { useInstallLocation } from "@/components/hooks/useInstallLocation";

import { Add, Close } from "@mui/icons-material";
import BackupTemplateListItem from "./BackupTemplateListItem";
import NewBackupTemplate from "./NewBackupTemplateListItem";

export default function BackupsPage() {
    // const [backupTemplates, setBackupTemplates] = useState([
    //   {
    //     name: "My Documents"
    //   },
    //   {
    //     name: "Articles"
    //   }
    // ]);

    const [backupTemplate, setBackupTemplate] = useState(null);

    const [newBackupTemplate, setNewBackupTemplate] = useState(false);
    const [isSavingTemplate, setIsSavingTemplate] = useState(false);
    const [isSavingSources, setIsSavingSources] = useState(false);
    const [hasPendingSource, setHasPendingSource] = useState(false);
    const hasValidSources =
        Array.isArray(backupTemplate?.locations) &&
        backupTemplate.locations.length > 0 &&
        backupTemplate.locations.every(isAbsoluteSourceLocation);

    const [downloadLocation, setDownloadLocation] = useState(null);

    // const [backups, setBackups] = useState([]);
    // const [backupsLoading, setBackupsLoading] = useState(false);

    const storageLocations = useSiteStore((state) => state.storageLocations);
    const awsUploadLocation = useSiteStore((state) => state.awsUploadLocation);
    const [isCreating, setIsCreating] = useState(false);

    const [compressionOptions, setCompressionOptions] = useState({
        type: false,
    });

    const initialEncryptionOptions = {
        type: false,
    };

    const [encryptionOptions, setEncryptionOptions] = useState(
        initialEncryptionOptions,
    );

    const [cloudOptions, setCloudOptions] = useState({
        type: false,
    });

    const {
        templates,
        isLoading: templatesIsLoading,
        // isError,
        mutate: mutateTemplates,
    } = useBackupTemplates();

    const {
        data: backups,
        isLoading: backupsIsLoading,
        // isError,
        mutate: mutateBackups,
    } = useBackups();

    const {
        data: installLocation,
        // isLoading: backupsIsLoading,
        // mutate: mutateBackups,
    } = useInstallLocation();

    const [searchModalOpen, setSearchModalOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

    // Filtered backups based on searchValue and favorite toggle
    const filteredBackups = useMemo(() => {
        let result = backups;
        if (searchValue) {
            const lower = searchValue.toLowerCase();
            result = result?.filter(
                (b) =>
                    (b.name && b.name.toLowerCase().includes(lower)) ||
                    (b.directPath &&
                        b.directPath.toLowerCase().includes(lower)),
            );
        }
        if (showFavoritesOnly) {
            result = result?.filter((b) => b.favorite);
        }
        return result;
    }, [backups, searchValue, showFavoritesOnly]);

    const activeFilters = useMemo(() => {
        let count = 0;
        if (searchValue) count++;
        if (showFavoritesOnly) count++;
        return count;
    }, [searchValue, showFavoritesOnly]);

    function closeTemplatePanel() {
        setBackupTemplate(null);
        setNewBackupTemplate(false);
        setHasPendingSource(false);
        setDownloadLocation(null);
        setCompressionOptions({ type: false });
        setEncryptionOptions(initialEncryptionOptions);
        setCloudOptions({ type: false });
    }

    return (
        <Box
            sx={(theme) => ({
                p: 0,
                borderLeft: "1px solid",
                borderRight: "1px solid",
                borderColor: theme.appAppearance.backupBorder,
            })}
        >
            {/* <Typography sx={{ mb: 5 }}>
        Backups
      </Typography> */}

            <Stack
                direction="row"
                spacing={0}
            >
                <Box
                    sx={{
                        width: "50%",
                        p: 1,
                        height: "var(--app-content-height)",
                        overflow: "auto",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            width: "100%",
                            gap: 1.5,
                            mt: 2,
                            mb: 2,
                        }}
                    >
                        <TextField
                            select
                            label="Backup Templates"
                            size="small"
                            fullWidth
                            value={
                                newBackupTemplate
                                    ? "new"
                                    : backupTemplate
                                      ? "template:" + backupTemplate.name
                                      : ""
                            }
                            disabled={
                                isCreating ||
                                isSavingTemplate ||
                                isSavingSources ||
                                templatesIsLoading
                            }
                            onChange={(event) => {
                                const value = event.target.value;
                                closeTemplatePanel();
                                if (value === "new") setNewBackupTemplate(true);
                                else
                                    setBackupTemplate(
                                        templates.find(
                                            (template) =>
                                                "template:" + template.name ===
                                                value,
                                        ) || null,
                                    );
                            }}
                            slotProps={{
                                inputLabel: { shrink: true },
                                select: {
                                    displayEmpty: true,
                                    renderValue: (value) =>
                                        value === "new"
                                            ? "Add template"
                                            : backupTemplate?.name ||
                                              "Select a template",
                                },
                            }}
                        >
                            <MenuItem
                                value=""
                                disabled
                            >
                                {templatesIsLoading
                                    ? "Loading templates…"
                                    : "Select a template"}
                            </MenuItem>
                            {templates.map((template) => (
                                <MenuItem
                                    key={template.name}
                                    value={"template:" + template.name}
                                >
                                    {template.name}
                                </MenuItem>
                            ))}
                            <MenuItem
                                value="new"
                                sx={{ gap: 1 }}
                            >
                                <Add fontSize="small" />
                                Add template
                            </MenuItem>
                        </TextField>
                        <Button
                            variant="outlined"
                            onClick={closeTemplatePanel}
                            disabled={
                                isCreating ||
                                isSavingTemplate ||
                                isSavingSources ||
                                (!backupTemplate && !newBackupTemplate)
                            }
                            sx={{ flexShrink: 0 }}
                        >
                            Cancel
                        </Button>
                    </Box>

                    {newBackupTemplate && (
                        <NewBackupTemplate
                            setNewBackupTemplate={setNewBackupTemplate}
                            onSavingChange={setIsSavingTemplate}
                        />
                    )}

                    {backupTemplate && (
                        <Card
                            variant="outlined"
                            sx={{ p: { xs: 2, md: 3 }, mb: 2 }}
                        >
                            <BackupTemplateListItem
                                key={backupTemplate.name}
                                backupTemplate={backupTemplate}
                                setBackupTemplate={setBackupTemplate}
                                onSourceSavingChange={setIsSavingSources}
                                onPendingSourceChange={setHasPendingSource}
                            />

                            {/* Backup Schedule Frequency Selection */}
                            {backupTemplate && (
                                <>
                                    <Typography sx={{ mb: 1 }}>
                                        Backup Schedule:
                                    </Typography>
                                    <Box sx={{ mb: 2 }}>
                                        {[
                                            "Daily",
                                            "Weekly",
                                            "Monthly",
                                            "Custom",
                                        ].map((option) => (
                                            <Button
                                                key={option}
                                                variant={
                                                    backupTemplate.schedule_frequency ===
                                                    option
                                                        ? "contained"
                                                        : "outlined"
                                                }
                                                color="primary"
                                                sx={{ mr: 1, mb: 1 }}
                                                onClick={async () => {
                                                    try {
                                                        const res = await fetch(
                                                            "/api/templates/edit",
                                                            {
                                                                method: "POST",
                                                                headers: {
                                                                    "Content-Type":
                                                                        "application/json",
                                                                },
                                                                body: JSON.stringify(
                                                                    {
                                                                        fileName:
                                                                            backupTemplate.name +
                                                                            ".json",
                                                                        schedule_frequency:
                                                                            option,
                                                                    },
                                                                ),
                                                            },
                                                        );
                                                        if (res.ok) {
                                                            // Update local state to reflect new schedule_frequency
                                                            setBackupTemplate({
                                                                ...backupTemplate,
                                                                schedule_frequency:
                                                                    option,
                                                            });
                                                        } else {
                                                            const data =
                                                                await res.json();
                                                            alert(
                                                                "Error: " +
                                                                    data.error,
                                                            );
                                                        }
                                                    } catch (err) {
                                                        alert(
                                                            "Unexpected error: " +
                                                                err.message,
                                                        );
                                                    }
                                                }}
                                            >
                                                {option}
                                            </Button>
                                        ))}
                                    </Box>
                                </>
                            )}

                            {backupTemplate && (
                                <>
                                    <Typography sx={{ mb: 1 }}>
                                        Backup destination:
                                    </Typography>

                                    <Box sx={{ mb: 2 }}>
                                        <Button
                                            variant={
                                                downloadLocation ==
                                                installLocation
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setDownloadLocation(
                                                    installLocation,
                                                );
                                            }}
                                        >
                                            {installLocation}
                                        </Button>

                                        {storageLocations?.map(
                                            (template_obj) => {
                                                return (
                                                    <Button
                                                        key={template_obj}
                                                        variant={
                                                            template_obj ==
                                                            downloadLocation
                                                                ? "contained"
                                                                : "outlined"
                                                        }
                                                        color="primary"
                                                        onClick={async () => {
                                                            setDownloadLocation(
                                                                template_obj,
                                                            );
                                                        }}
                                                    >
                                                        {template_obj}
                                                    </Button>
                                                );
                                            },
                                        )}
                                    </Box>

                                    <Typography sx={{ mb: 1 }}>
                                        Compression Options
                                    </Typography>

                                    <Box sx={{ mb: 2 }}>
                                        <Button
                                            variant={
                                                !compressionOptions?.type
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setCompressionOptions({
                                                    ...compressionOptions,
                                                    type: false,
                                                });
                                            }}
                                        >
                                            None
                                        </Button>
                                        <Button
                                            variant={
                                                compressionOptions?.type ==
                                                "ZIP"
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setCompressionOptions({
                                                    ...compressionOptions,
                                                    type: "ZIP",
                                                });
                                            }}
                                        >
                                            ZIP
                                        </Button>
                                        {/* <Button
                variant={'outlined'}
                color="primary"
                onClick={async () => {
                  
                }}
              >
                GZ
              </Button> */}
                                    </Box>

                                    <Typography sx={{ mb: 0 }}>
                                        Encryption Options
                                    </Typography>

                                    <Typography
                                        sx={{ mb: 1, fontSize: "0.8rem" }}
                                    >
                                        Encrypt backup contents using
                                        AES-256-CBC
                                    </Typography>

                                    <Box sx={{ mb: 2 }}>
                                        <Button
                                            variant={
                                                !encryptionOptions?.type
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setEncryptionOptions({
                                                    ...encryptionOptions,
                                                    type: false,
                                                });
                                            }}
                                        >
                                            None
                                        </Button>

                                        <Button
                                            variant={
                                                encryptionOptions?.type ==
                                                "AES-256-CBC"
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setEncryptionOptions({
                                                    ...encryptionOptions,
                                                    type: "AES-256-CBC",
                                                });
                                            }}
                                        >
                                            AES-256-CBC
                                        </Button>

                                        <Button
                                            variant={"outlined"}
                                            color="primary"
                                            disabled
                                            onClick={async () => {
                                                setEncryptionOptions({
                                                    ...encryptionOptions,
                                                    type: "VeraCrypt",
                                                });
                                            }}
                                        >
                                            VeraCrypt
                                        </Button>
                                    </Box>

                                    <Typography sx={{ mb: 0 }}>
                                        Cloud Upload
                                    </Typography>

                                    <Typography
                                        sx={{ mb: 1, fontSize: "0.8rem" }}
                                    >
                                        Upload the finished backup to a cloud
                                        provider?
                                    </Typography>

                                    <Box sx={{ mb: 2 }}>
                                        <Button
                                            variant={
                                                !cloudOptions?.type
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setCloudOptions({
                                                    type: false,
                                                });
                                            }}
                                        >
                                            None
                                        </Button>

                                        <Button
                                            variant={
                                                cloudOptions?.type == "AWS S3"
                                                    ? "contained"
                                                    : "outlined"
                                            }
                                            color="primary"
                                            onClick={async () => {
                                                setCloudOptions({
                                                    type: "AWS S3",
                                                });
                                            }}
                                        >
                                            S3
                                        </Button>
                                    </Box>

                                    <Box
                                        sx={{
                                            mb: 2,
                                            mt: 4,
                                        }}
                                    >
                                        {!hasValidSources && (
                                            <Alert
                                                severity="info"
                                                sx={{ mb: 2 }}
                                            >
                                                Add at least one full source
                                                file or folder path to this
                                                template using Add source above.
                                            </Alert>
                                        )}
                                        {hasPendingSource && (
                                            <Alert
                                                severity="info"
                                                sx={{ mb: 2 }}
                                            >
                                                Click Add source to save the
                                                path you entered before creating
                                                a backup.
                                            </Alert>
                                        )}
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            disabled={
                                                isCreating ||
                                                isSavingSources ||
                                                hasPendingSource ||
                                                !hasValidSources ||
                                                !downloadLocation
                                            }
                                            onClick={async () => {
                                                setIsCreating(true);
                                                try {
                                                    const post = async (
                                                        url,
                                                        body,
                                                    ) => {
                                                        const response =
                                                            await fetch(url, {
                                                                method: "POST",
                                                                headers: {
                                                                    "Content-Type":
                                                                        "application/json",
                                                                },
                                                                body: JSON.stringify(
                                                                    body,
                                                                ),
                                                            });
                                                        const data =
                                                            await response.json();
                                                        if (!response.ok)
                                                            throw new Error(
                                                                data.error ||
                                                                    "Request failed",
                                                            );
                                                        return data;
                                                    };
                                                    if (
                                                        cloudOptions.type &&
                                                        !awsUploadLocation.startsWith(
                                                            "s3://",
                                                        )
                                                    )
                                                        throw new Error(
                                                            "Set an AWS S3 upload location in Settings",
                                                        );
                                                    const data = await post(
                                                        "/api/backups/create",
                                                        {
                                                            backupTemplate,
                                                            downloadLocation,
                                                        },
                                                    );
                                                    if (
                                                        compressionOptions.type ===
                                                        "ZIP"
                                                    )
                                                        await post(
                                                            "/api/backups/compress",
                                                            {
                                                                folderPath:
                                                                    data.folder,
                                                            },
                                                        );
                                                    if (encryptionOptions.type)
                                                        await post(
                                                            "/api/file-encrypt",
                                                            {
                                                                filePath:
                                                                    data.folder,
                                                            },
                                                        );
                                                    if (
                                                        cloudOptions.type ===
                                                        "AWS S3"
                                                    )
                                                        await post(
                                                            "/api/aws/upload",
                                                            {
                                                                localPath:
                                                                    data.folder,
                                                                templatePath:
                                                                    data.backup
                                                                        .templatePath,
                                                                s3Uri: awsUploadLocation,
                                                            },
                                                        );
                                                    setBackupTemplate(null);
                                                    setDownloadLocation(null);
                                                    setCompressionOptions({
                                                        type: false,
                                                    });
                                                    setEncryptionOptions(
                                                        initialEncryptionOptions,
                                                    );
                                                    setCloudOptions({
                                                        type: false,
                                                    });
                                                } catch (error) {
                                                    alert(error.message);
                                                } finally {
                                                    await mutateBackups();
                                                    setIsCreating(false);
                                                }
                                            }}
                                        >
                                            {isCreating
                                                ? "Creating Backup…"
                                                : "Create Backup"}
                                        </Button>
                                    </Box>
                                </>
                            )}
                        </Card>
                    )}
                </Box>

                <Box
                    sx={{
                        width: "50%",
                        borderLeft: "1px solid",
                        borderColor: "divider",
                        // paddingLeft: '1rem',
                        height: "var(--app-content-height)",
                        overflow: "auto",
                        position: "relative",
                    }}
                >
                    <Box
                        sx={(theme) => ({
                            height: 50,
                            position: "absolute",
                            width: "100%",
                            right: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            px: 1,
                            bgcolor: theme.appAppearance.toolbarBackground,
                            zIndex: 1,
                        })}
                    >
                        <Box>
                            <Tooltip title="Open Backups">
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    sx={{ minWidth: 20 }}
                                    onClick={async () => {
                                        try {
                                            const res = await fetch(
                                                "/api/open-backups",
                                                {
                                                    method: "GET",
                                                },
                                            );

                                            const data = await res.json();

                                            if (res.ok) {
                                                console.log("Success:", data);
                                            } else {
                                                console.error(
                                                    "Error:",
                                                    data.error,
                                                );
                                                alert(`Error: ${data.error}`);
                                            }
                                        } catch (err) {
                                            console.error(
                                                "Unexpected error:",
                                                err,
                                            );
                                            alert(
                                                "An unexpected error occurred.",
                                            );
                                        }
                                    }}
                                >
                                    <FindInPageIcon />
                                    {/* Backups */}
                                </Button>
                            </Tooltip>

                            <Tooltip title="Open Templates">
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    sx={{ minWidth: 20 }}
                                    onClick={async () => {
                                        try {
                                            const res = await fetch(
                                                "/api/open-backup-templates",
                                                {
                                                    method: "GET",
                                                },
                                            );

                                            const data = await res.json();

                                            if (res.ok) {
                                                console.log("Success:", data);
                                            } else {
                                                console.error(
                                                    "Error:",
                                                    data.error,
                                                );
                                                alert(`Error: ${data.error}`);
                                            }
                                        } catch (err) {
                                            console.error(
                                                "Unexpected error:",
                                                err,
                                            );
                                            alert(
                                                "An unexpected error occurred.",
                                            );
                                        }
                                    }}
                                >
                                    <FindInPageIcon />
                                    {/* Templates */}
                                </Button>
                            </Tooltip>
                        </Box>

                        <Box>
                            <Button
                                variant="outlined"
                                color="primary"
                                size="small"
                                onClick={() => setSearchModalOpen(true)}
                            >
                                Search & Filters ({activeFilters})
                            </Button>
                            {activeFilters > 0 && (
                                <Button
                                    variant="outlined"
                                    color="secondary"
                                    size="small"
                                    onClick={() => {
                                        setSearchValue("");
                                        setShowFavoritesOnly(false);
                                    }}
                                    sx={{ ml: 1 }}
                                >
                                    <Close />
                                </Button>
                            )}
                        </Box>

                        <Box>
                            <Tooltip title="Refresh Backups">
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    sx={{ minWidth: 20 }}
                                    onClick={async () => {
                                        mutateBackups();
                                    }}
                                >
                                    <RefreshIcon />
                                </Button>
                            </Tooltip>

                            <Tooltip title="Refresh Templates">
                                <Button
                                    variant="contained"
                                    color="primary"
                                    size="small"
                                    sx={{ minWidth: 20 }}
                                    onClick={async () => {
                                        mutateTemplates();
                                    }}
                                >
                                    <RefreshIcon />
                                </Button>
                            </Tooltip>
                        </Box>
                    </Box>

                    <Modal
                        open={searchModalOpen}
                        onClose={() => setSearchModalOpen(false)}
                        aria-labelledby="search-modal-title"
                        aria-describedby="search-modal-desc"
                    >
                        <Box
                            sx={{
                                position: "absolute",
                                top: "50%",
                                left: "50%",
                                transform: "translate(-50%, -50%)",
                                bgcolor: "background.paper",
                                boxShadow: 24,
                                p: 4,
                                borderRadius: 2,
                                minWidth: 300,
                            }}
                        >
                            <Typography
                                id="search-modal-title"
                                variant="h6"
                                sx={{ mb: 2 }}
                            >
                                Search Backups
                            </Typography>
                            <Box sx={{ mt: 2, mb: 2 }}>
                                <Button
                                    variant={
                                        showFavoritesOnly
                                            ? "contained"
                                            : "outlined"
                                    }
                                    color="primary"
                                    onClick={() =>
                                        setShowFavoritesOnly((v) => !v)
                                    }
                                    sx={{ minWidth: 120, width: "100%" }}
                                >
                                    {showFavoritesOnly
                                        ? "Showing Favorites"
                                        : "Show Favorites Only"}
                                </Button>
                            </Box>
                            <TextField
                                fullWidth
                                label="Search"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                autoFocus
                            />
                            <Box sx={{ mt: 2, textAlign: "right" }}>
                                <Button
                                    onClick={() => setSearchModalOpen(false)}
                                    variant="contained"
                                >
                                    Close
                                </Button>
                            </Box>
                        </Box>
                    </Modal>

                    {backupsIsLoading && (
                        <Box
                            mt={8}
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            <CircularProgress sx={{ mr: 2 }} />
                            <div>Loading</div>
                        </Box>
                    )}

                    {!backupsIsLoading && (
                        <>
                            {filteredBackups?.length > 0 ? (
                                <Box
                                    sx={{
                                        mb: 1,
                                        mt: 6,
                                    }}
                                >
                                    {/* <Box sx={{ mb: 2 }}>
                  {backups?.length} Backups - {filesize(backups?.reduce((acc, b) => acc + b.size, 0))} total!
                </Box> */}

                                    <BackupsList backups={filteredBackups} />
                                </Box>
                            ) : (
                                <Box
                                    sx={{
                                        mb: 1,
                                    }}
                                >
                                    No Backups!
                                </Box>
                            )}
                        </>
                    )}
                </Box>
            </Stack>
        </Box>
    );
}
